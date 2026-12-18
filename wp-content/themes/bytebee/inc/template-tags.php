<?php
defined( 'ABSPATH' ) || exit;

function bytebee_reading_time( $post = null ) {
	$words = str_word_count( wp_strip_all_tags( get_post_field( 'post_content', $post ) ) );
	return max( 1, (int) ceil( $words / 220 ) );
}

function bytebee_primary_category( $post = null ) {
	$cats = get_the_category( $post );
	if ( ! $cats ) {
		return null;
	}
	foreach ( $cats as $c ) {
		if ( 'uncategorized' !== $c->slug ) {
			return $c;
		}
	}
	return $cats[0];
}

function bytebee_meta( $post = null ) {
	printf(
		'<div class="meta"><time datetime="%1$s">%2$s</time><span aria-hidden="true">·</span><span>%3$s</span></div>',
		esc_attr( get_the_date( 'c', $post ) ),
		esc_html( get_the_date( '', $post ) ),
		/* translators: %d: minutes */
		esc_html( sprintf( _n( '%d min read', '%d min read', bytebee_reading_time( $post ), 'bytebee' ), bytebee_reading_time( $post ) ) )
	);
}

/** Category links for the primary nav fallback when no menu is assigned. */
function bytebee_nav_fallback() {
	echo '<ul>';
	wp_list_categories( array(
		'title_li'   => '',
		'hide_empty' => false,
		'exclude'    => (int) get_option( 'default_category' ),
		'orderby'    => 'term_order',
		'depth'      => 2,
	) );
	$gadgets = get_page_by_path( 'gadgets' );
	if ( $gadgets ) {
		printf( '<li><a href="%s">%s</a></li>', esc_url( get_permalink( $gadgets ) ), esc_html__( 'Gadgets', 'bytebee' ) );
	}
	echo '</ul>';
}

function bytebee_social_icons() {
	$icons = array(
		'youtube'   => array( 'YouTube', '<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9l5.8 3.1-5.8 3.1z"/>' ),
		'instagram' => array( 'Instagram', '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM21.9 7.1c-.1-1.6-.4-3-1.6-4.2S17.6 1.4 16 1.3C14.3 1.2 9.7 1.2 8 1.3c-1.6.1-3 .4-4.2 1.6S2.2 5.5 2.1 7.1C2 8.8 2 13.2 2.1 14.9c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.7.1 6.3.1 8 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.7.1-6.1 0-7.8z"/>' ),
		'x'         => array( 'X', '<path d="M17.8 2h3.3l-7.2 8.3L22.4 22h-6.6l-5.2-6.8L4.6 22H1.3l7.7-8.8L.9 2h6.8l4.7 6.2L17.8 2zm-1.1 18h1.8L6.9 3.9H5L16.7 20z"/>' ),
		'facebook'  => array( 'Facebook', '<path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z"/>' ),
	);
	$out = '';
	foreach ( $icons as $key => $icon ) {
		$url = get_theme_mod( 'bytebee_social_' . $key );
		if ( $url ) {
			$out .= sprintf( '<a href="%1$s" rel="noopener me" target="_blank" aria-label="%2$s"><svg viewBox="0 0 24 24" aria-hidden="true">%3$s</svg></a>', esc_url( $url ), esc_attr( $icon[0] ), $icon[1] );
		}
	}
	if ( $out ) {
		echo '<div class="socials">' . $out . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- built from escaped parts.
	}
}

/** Render a grid of gadget picks from inc/gadgets.php. */
function bytebee_gadget_grid( $items ) {
	$uploads = wp_get_upload_dir();
	echo '<div class="gadget-grid">';
	foreach ( $items as $g ) {
		$img = preg_match( '#^https?://#', $g['image'] ) ? $g['image'] : trailingslashit( $uploads['baseurl'] ) . ltrim( $g['image'], '/' );
		printf(
			'<a class="gadget" href="%1$s" target="_blank" rel="sponsored noopener"><div class="gadget-img"><img src="%2$s" alt="%3$s" loading="lazy" decoding="async" width="400" height="400"></div><div class="gadget-body"><p class="gadget-name">%4$s</p><div class="gadget-foot"><span class="gadget-price">%5$s</span><span class="gadget-store">%6$s ↗</span></div></div></a>',
			esc_url( $g['url'] ),
			esc_url( $img ),
			esc_attr( $g['alt'] ),
			esc_html( $g['name'] ),
			esc_html( $g['price'] ),
			esc_html( $g['store'] ? $g['store'] : __( 'Buy', 'bytebee' ) )
		);
	}
	echo '</div>';
}
