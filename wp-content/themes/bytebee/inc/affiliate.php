<?php
/**
 * Amazon affiliate links.
 *
 * Write a normal amazon.in link in any post. On display this file adds the
 * Associates tag when the link has none, marks the link as sponsored, and
 * shows the disclosure at the top of the post.
 */
defined( 'ABSPATH' ) || exit;

function bytebee_amazon_tag() {
	return (string) apply_filters( 'bytebee_amazon_tag', 'bytebee05-21' );
}

/** True for amazon.in and Amazon's own short links. */
function bytebee_is_amazon_url( $url ) {
	$host = strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) );
	return (bool) preg_match( '/^(?:(?:www\.|m\.)?amazon\.in|amzn\.to|amzn\.in|link\.amazon)$/', $host );
}

/** Add the tag to a full amazon.in link. Short links and links that already carry a tag stay as they are. */
function bytebee_amazon_url( $url ) {
	$host = strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) );
	parse_str( (string) wp_parse_url( $url, PHP_URL_QUERY ), $query );
	if ( ! preg_match( '/(?:^|\.)amazon\.in$/', $host ) || ! empty( $query['tag'] ) ) {
		return $url;
	}
	return add_query_arg( 'tag', bytebee_amazon_tag(), $url );
}

add_filter( 'the_content', function ( $html ) {
	// Automatic excerpts run this filter too, and must not start with the disclosure.
	if ( doing_filter( 'get_the_excerpt' ) ) {
		return $html;
	}
	if ( false === stripos( $html, 'amazon' ) && false === stripos( $html, 'amzn' ) ) {
		return $html;
	}
	$found = false;
	$out   = preg_replace_callback( '#<a\b[^>]*>#i', function ( $m ) use ( &$found ) {
		if ( ! preg_match( '#\shref=(["\'])(.*?)\1#i', $m[0], $h ) ) {
			return $m[0];
		}
		$url = html_entity_decode( $h[2], ENT_QUOTES | ENT_HTML5, 'UTF-8' );
		if ( ! bytebee_is_amazon_url( $url ) ) {
			return $m[0];
		}
		$found = true;
		$a     = preg_replace( '#\s(?:href|rel|target)=(["\']).*?\1#i', '', $m[0] );
		return '<a href="' . esc_url( bytebee_amazon_url( $url ) ) . '" target="_blank" rel="sponsored nofollow noopener"' . substr( $a, 2 );
	}, $html );
	if ( null === $out || ! $found ) {
		return $html;
	}
	return '<div class="aff-note">' . esc_html__( 'As an Amazon Associate we earn from qualifying purchases.', 'bytebee' ) . '</div>' . "\n" . $out;
}, 21 );
