<?php
/**
 * ByteBee Studio: shared setup. Sign-in and storage come from the WordPress install one folder up,
 * so there is no second password and nothing secret in this folder.
 */
if ( ! defined( 'BB_STUDIO' ) ) { http_response_code( 403 ); exit; }

ini_set( 'display_errors', '0' );
require dirname( __DIR__ ) . '/wp-load.php';

const STUDIO_TYPE    = 'bb_studio';
const STUDIO_FORMATS = array( 'video', 'short', 'article' );
const STUDIO_STAGES  = array( 'idea', 'script', 'film', 'edit', 'ready', 'posted' );
const STUDIO_TOPICS  = array( 'Gadget review', 'Tech news', 'Updates', 'AI', 'How-to and fixes', 'Buying guide', 'Gaming and apps', 'Opinion' );
/* Text fields and the most characters each may hold. */
const STUDIO_TEXT = array(
	'title' => 200, 'topic' => 40, 'keyword' => 120, 'hook' => 400, 'script' => 60000, 'description' => 5000,
	'tags' => 500, 'thumb' => 120, 'notes' => 20000, 'link' => 500,
);

/* Registered only while the Studio runs: the website never sees these items. */
register_post_type( STUDIO_TYPE, array( 'public' => false, 'rewrite' => false, 'query_var' => false, 'can_export' => true, 'supports' => array( 'title' ) ) );

nocache_headers();
header( 'X-Robots-Tag: noindex, nofollow' );
header( 'X-Frame-Options: DENY' );
header( 'Referrer-Policy: strict-origin-when-cross-origin' );
header( "Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https://bytebee.tech data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" );

function studio_allowed( $user = null ) {
	$user = $user ? $user : wp_get_current_user();
	return $user && $user->exists() && user_can( $user, 'edit_others_posts' );
}

function studio_topics() {
	$own = get_option( 'bb_studio_topics', array() );
	return array_values( array_unique( array_merge( STUDIO_TOPICS, is_array( $own ) ? $own : array() ) ) );
}

/* Eight wrong passwords from one address lock sign-in from it for 15 minutes. */
function studio_tries( $add = false ) {
	$key = 'studio_try_' . md5( isset( $_SERVER['REMOTE_ADDR'] ) ? $_SERVER['REMOTE_ADDR'] : '' );
	$n   = (int) get_transient( $key );
	if ( $add ) { set_transient( $key, ++$n, 15 * MINUTE_IN_SECONDS ); }
	return $n;
}

function studio_read( $post ) {
	$d = json_decode( (string) get_post_meta( $post->ID, '_studio', true ), true );
	return studio_clean( is_array( $d ) ? $d : array() ) + array( 'id' => $post->ID );
}

function studio_clean( $in ) {
	$out = array();
	foreach ( STUDIO_TEXT as $k => $max ) {
		$v         = isset( $in[ $k ] ) && is_scalar( $in[ $k ] ) ? wp_check_invalid_utf8( (string) $in[ $k ] ) : '';
		$out[ $k ] = mb_substr( str_replace( "\r\n", "\n", $v ), 0, $max );
	}
	$out['title'] = trim( preg_replace( '/\s+/u', ' ', $out['title'] ) );
	$out['link']  = preg_match( '#^https://#', $out['link'] ) ? esc_url_raw( $out['link'] ) : '';
	$out['format'] = isset( $in['format'] ) && in_array( $in['format'], STUDIO_FORMATS, true ) ? $in['format'] : 'video';
	$out['stage']  = isset( $in['stage'] ) && in_array( $in['stage'], STUDIO_STAGES, true ) ? $in['stage'] : 'idea';
	$date          = isset( $in['date'] ) ? (string) $in['date'] : '';
	$out['date']   = preg_match( '/^(\d{4})-(\d\d)-(\d\d)$/', $date, $m ) && checkdate( (int) $m[2], (int) $m[3], (int) $m[1] ) ? $date : '';
	foreach ( array( 'parent', 'article', 'rev' ) as $k ) { $out[ $k ] = isset( $in[ $k ] ) ? absint( $in[ $k ] ) : 0; }
	$out['key']  = isset( $in['key'] ) ? sanitize_key( $in['key'] ) : '';
	$out['done'] = array();
	foreach ( isset( $in['done'] ) && is_array( $in['done'] ) ? array_slice( $in['done'], 0, 30 ) : array() as $t ) {
		if ( is_string( $t ) ) { $out['done'][] = mb_substr( $t, 0, 80 ); }
	}
	return $out;
}

/* Returns the stored item, or a WP_Error. */
function studio_write( $id, $item ) {
	$item = studio_clean( $item );
	if ( '' === $item['title'] ) { return new WP_Error( 'title', 'Give it a title first.' ); }
	$id = wp_insert_post( wp_slash( array(
		'ID' => $id, 'post_type' => STUDIO_TYPE, 'post_status' => 'private', 'post_title' => $item['title'],
	) ), true );
	if ( is_wp_error( $id ) ) { return $id; }
	update_post_meta( $id, '_studio', wp_slash( wp_json_encode( $item, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) ) );
	return $item + array( 'id' => $id );
}

function studio_items() {
	$posts = get_posts( array( 'post_type' => STUDIO_TYPE, 'post_status' => 'private', 'numberposts' => 1000, 'orderby' => 'modified', 'order' => 'DESC' ) );
	return array_map( 'studio_read', $posts );
}

/* The website's own articles: recent, scheduled and drafts. Read only. */
function studio_articles() {
	$out = array();
	foreach ( get_posts( array( 'post_type' => 'post', 'post_status' => array( 'publish', 'future', 'draft', 'pending' ), 'numberposts' => 300, 'orderby' => 'date', 'order' => 'DESC' ) ) as $p ) {
		$out[] = array(
			'id'     => $p->ID,
			'title'  => html_entity_decode( get_the_title( $p ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ),
			'status' => 'pending' === $p->post_status ? 'draft' : $p->post_status,
			'date'   => substr( $p->post_date, 0, 10 ),
			'time'   => substr( $p->post_date, 11, 5 ),
			'url'    => 'publish' === $p->post_status ? get_permalink( $p ) : '',
			'edit'   => admin_url( 'post.php?action=edit&post=' . $p->ID ),
			'topics' => wp_list_pluck( get_the_category( $p->ID ), 'name' ),
			'thumb'  => (string) get_the_post_thumbnail_url( $p, 'thumbnail' ),
		);
	}
	return $out;
}

/* Plain script text to WordPress blocks: "## " headings, "- " lists, paragraphs. */
function studio_blocks( $text ) {
	$out = '';
	foreach ( preg_split( '/\n\s*\n/', trim( $text ) ) as $part ) {
		$lines = array_filter( array_map( 'trim', explode( "\n", $part ) ), 'strlen' );
		$para  = array(); $list = array();
		$flush = function () use ( &$para, &$list, &$out ) {
			if ( $para ) { $out .= "<!-- wp:paragraph -->\n<p>" . implode( '<br>', $para ) . "</p>\n<!-- /wp:paragraph -->\n\n"; }
			if ( $list ) { $out .= "<!-- wp:list -->\n<ul class=\"wp-block-list\">" . implode( '', array_map( function ( $x ) { return "<!-- wp:list-item -->\n<li>$x</li>\n<!-- /wp:list-item -->"; }, $list ) ) . "</ul>\n<!-- /wp:list -->\n\n"; }
			$para = $list = array();
		};
		foreach ( $lines as $l ) {
			if ( preg_match( '/^(#{2,3}) +(.+)/', $l, $m ) ) {
				$flush(); $n = strlen( $m[1] );
				$out .= '<!-- wp:heading' . ( 3 === $n ? ' {"level":3}' : '' ) . " -->\n<h$n class=\"wp-block-heading\">" . esc_html( $m[2] ) . "</h$n>\n<!-- /wp:heading -->\n\n";
			} elseif ( preg_match( '/^[-*] +(.+)/', $l, $m ) ) {
				if ( $para ) { $flush(); }
				$list[] = esc_html( $m[1] );
			} else {
				if ( $list ) { $flush(); }
				$para[] = esc_html( $l );
			}
		}
		$flush();
	}
	return $out;
}
