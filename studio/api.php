<?php
/**
 * ByteBee Studio: everything the app reads and writes. POST, JSON in, JSON out.
 * The app signs in with a WordPress session and a nonce. "import" takes a WordPress application password.
 */
define( 'BB_STUDIO', 1 );
require __DIR__ . '/inc.php';

function out( $data, $code = 200 ) {
	status_header( $code );
	header( 'Content-Type: application/json; charset=utf-8' );
	echo wp_json_encode( $data );
	exit;
}
function fail( $msg, $code = 400, $more = array() ) { out( array( 'error' => $msg ) + $more, $code ); }

/* A JSON body can't be sent from another site without that site being allowed to, and none is. */
if ( 'POST' !== $_SERVER['REQUEST_METHOD'] || 0 !== strpos( isset( $_SERVER['CONTENT_TYPE'] ) ? $_SERVER['CONTENT_TYPE'] : '', 'application/json' ) ) { fail( 'Not found', 404 ); }
$in = json_decode( file_get_contents( 'php://input' ), true );
if ( ! is_array( $in ) ) { fail( 'Bad request' ); }
$do = isset( $_GET['do'] ) ? $_GET['do'] : '';

if ( 'login' === $do ) {
	if ( studio_tries() >= 8 ) { fail( 'Too many tries. Wait 15 minutes, then try again.', 429 ); }
	$user = isset( $in['user'] ) ? trim( (string) $in['user'] ) : '';
	$pass = isset( $in['pass'] ) ? (string) $in['pass'] : '';
	$u    = '' === $user || '' === $pass ? new WP_Error() : wp_authenticate( $user, $pass );
	if ( is_wp_error( $u ) ) { studio_tries( true ); fail( 'That username and password do not match your WordPress login.', 401 ); }
	if ( ! studio_allowed( $u ) ) { fail( 'This WordPress account can write but not manage posts, so it cannot open the Studio.', 403 ); }
	wp_set_auth_cookie( $u->ID, true, is_ssl() );
	out( array( 'ok' => true ) );
}

if ( 'import' === $do ) {
	if ( studio_tries() >= 8 ) { fail( 'Too many tries', 429 ); }
	$u = isset( $_SERVER['PHP_AUTH_USER'] ) ? $_SERVER['PHP_AUTH_USER'] : '';
	$p = isset( $_SERVER['PHP_AUTH_PW'] ) ? $_SERVER['PHP_AUTH_PW'] : '';
	foreach ( array( 'HTTP_AUTHORIZATION', 'REDIRECT_HTTP_AUTHORIZATION' ) as $k ) {
		if ( '' === $u && ! empty( $_SERVER[ $k ] ) && preg_match( '/^Basic (.+)$/i', $_SERVER[ $k ], $m ) ) {
			list( $u, $p ) = array_pad( explode( ':', (string) base64_decode( $m[1] ), 2 ), 2, '' );
		}
	}
	add_filter( 'application_password_is_api_request', '__return_true' );
	$user = wp_authenticate_application_password( null, $u, $p );
	if ( ! ( $user instanceof WP_User ) || ! studio_allowed( $user ) ) { studio_tries( true ); fail( 'Not allowed', 401 ); }
	wp_set_current_user( $user->ID );

	$have = array();
	foreach ( array( 'private', 'trash' ) as $status ) {
		foreach ( get_posts( array( 'post_type' => STUDIO_TYPE, 'post_status' => $status, 'numberposts' => -1 ) ) as $post ) {
			$it = studio_read( $post );
			if ( $it['key'] && ! isset( $have[ $it['key'] ] ) ) { $have[ $it['key'] ] = $it + array( 'trash' => 'trash' === $status ); }
		}
	}
	$sum = array( 'feeds' => empty( $in['check'] ) ? '' : implode( ', ', studio_radar( true ) ), 'channel' => empty( $in['check'] ) ? 0 : count( studio_channel( true )['videos'] ), 'added' => 0, 'filled' => 0, 'left' => 0, 'kept' => array() );
	foreach ( isset( $in['items'] ) && is_array( $in['items'] ) ? $in['items'] : array() as $raw ) {
		$new = studio_clean( is_array( $raw ) ? $raw : array() );
		if ( ! $new['key'] || ! $new['title'] ) { fail( 'Every item needs a key and a title' ); }
		$new['rev'] = 1;
		if ( ! isset( $have[ $new['key'] ] ) ) {
			$made = studio_write( 0, $new );
			if ( is_wp_error( $made ) ) { fail( $made->get_error_message(), 500 ); }
			$have[ $new['key'] ] = $made + array( 'trash' => false );
			$sum['added']++;
			continue;
		}
		/* Never overwrite what was typed in the app: only empty fields are filled. */
		$old = $have[ $new['key'] ]; $changed = false;
		/* "was" corrects facts: each field it names is replaced only while it still holds the text that was sent. */
		$was = isset( $raw['was'] ) && is_array( $raw['was'] ) ? $raw['was'] : array();
		if ( $was && ! $old['trash'] && 'posted' !== $old['stage'] ) {
			$was = array_intersect_key( $was, array_flip( array( 'title', 'hook', 'script', 'notes', 'why', 'keyword', 'play', 'due' ) ) );
			$sent = studio_clean( $was );
			foreach ( array_keys( $was ) as $k ) {
				if ( $old[ $k ] === $new[ $k ] ) { continue; }
				if ( $old[ $k ] === $sent[ $k ] ) { $old[ $k ] = $new[ $k ]; $changed = true; } else { $sum['kept'][] = $new['key'] . ' ' . $k; }
			}
		}
		if ( ! $old['trash'] ) {
			foreach ( array( 'keyword', 'hook', 'script', 'description', 'tags', 'thumb', 'notes', 'date', 'topic', 'play', 'due', 'why' ) as $k ) {
				if ( '' === $old[ $k ] && '' !== $new[ $k ] ) { $old[ $k ] = $new[ $k ]; $changed = true; }
			}
		}
		if ( $changed ) { $old['rev']++; studio_write( $old['id'], $old ); $sum['filled']++; } else { $sum['left']++; }
	}
	out( $sum );
}

if ( ! studio_allowed() ) { fail( 'You are signed out. Sign in again to keep working.', 401 ); }
if ( ! wp_verify_nonce( isset( $_SERVER['HTTP_X_STUDIO_NONCE'] ) ? $_SERVER['HTTP_X_STUDIO_NONCE'] : '', 'bb_studio' ) ) { fail( 'This page is too old. Reload it to keep working.', 403 ); }

function item_or_fail( $id, $status = 'private' ) {
	$post = get_post( absint( $id ) );
	if ( ! $post || STUDIO_TYPE !== $post->post_type || $status !== $post->post_status ) { fail( 'That item was deleted.', 404 ); }
	return $post;
}

switch ( $do ) {
	case 'logout':
		wp_logout();
		out( array( 'ok' => true ) );

	case 'refresh':
		out( array( 'items' => studio_items(), 'articles' => studio_articles(), 'topics' => studio_topics(), 'goals' => studio_goals(), 'gear' => studio_gear(), 'recent' => studio_recent(), 'nonce' => wp_create_nonce( 'bb_studio' ) ) );

	case 'save':
		$item = isset( $in['item'] ) && is_array( $in['item'] ) ? $in['item'] : array();
		$id   = isset( $item['id'] ) ? absint( $item['id'] ) : 0;
		$rev  = 0;
		if ( $id ) {
			$old = studio_read( item_or_fail( $id ) );
			$rev = $old['rev'];
			if ( $rev !== ( isset( $item['rev'] ) ? absint( $item['rev'] ) : 0 ) ) {
				fail( 'This was changed on another device.', 409, array( 'item' => $old ) );
			}
			$item += $old;   /* A field the page did not send stays as it was. */
			$item['key'] = $old['key'];
			$item['article'] = $old['article'];
			$item['cover'] = $old['cover'];
		} else {
			$item['key'] = ''; $item['article'] = 0; $item['cover'] = 0;
		}
		$item['rev'] = $rev + 1;
		$saved = studio_write( $id, $item );
		is_wp_error( $saved ) ? fail( $saved->get_error_message() ) : out( array( 'item' => $saved ) );

	case 'trash':
		$post = item_or_fail( isset( $in['id'] ) ? $in['id'] : 0 );
		wp_trash_post( $post->ID ) ? out( array( 'ok' => true ) ) : fail( 'Could not delete it. Try again.', 500 );

	case 'restore':
		$post = item_or_fail( isset( $in['id'] ) ? $in['id'] : 0, 'trash' );
		wp_untrash_post( $post->ID );
		wp_update_post( array( 'ID' => $post->ID, 'post_status' => 'private' ) );
		out( array( 'item' => studio_read( get_post( $post->ID ) ) ) );

	case 'goals':
		update_option( 'bb_studio_goals', studio_goals( ( isset( $in['goals'] ) && is_array( $in['goals'] ) ? $in['goals'] : array() ) + studio_goals() ), false );
		out( array( 'goals' => studio_goals() ) );

	case 'gear':
		out( array( 'gear' => studio_gear( isset( $in['items'] ) && is_array( $in['items'] ) ? $in['items'] : array() ) ) );

	case 'radar':
		out( array( 'stories' => studio_radar() ) );

	case 'channel':
		out( studio_channel() );

	case 'cover':
		/* A small JPEG made by the thumbnail maker. Kept with the item, never in the public media library. */
		$item = studio_read( item_or_fail( isset( $in['id'] ) ? $in['id'] : 0 ) );
		$raw  = isset( $in['jpeg'] ) && is_string( $in['jpeg'] ) ? base64_decode( $in['jpeg'], true ) : false;
		$size = $raw && strlen( $raw ) < 250000 ? getimagesizefromstring( $raw ) : false;
		if ( ! $size || IMAGETYPE_JPEG !== $size[2] || $size[0] > 1000 || $size[1] > 1000 ) { fail( 'That picture could not be saved.' ); }
		update_post_meta( $item['id'], '_studio_cover', base64_encode( $raw ) );
		$item['cover'] = time(); $item['rev']++;
		out( array( 'item' => studio_write( $item['id'], $item ) ) );

	case 'topic':
		$name = isset( $in['name'] ) ? mb_substr( trim( sanitize_text_field( (string) $in['name'] ) ), 0, 40 ) : '';
		if ( '' === $name ) { fail( 'Type a topic name.' ); }
		$own = get_option( 'bb_studio_topics', array() );
		$own = is_array( $own ) ? $own : array();
		if ( count( $own ) >= 30 ) { fail( 'You already have 30 extra topics.' ); }
		if ( ! in_array( mb_strtolower( $name ), array_map( 'mb_strtolower', studio_topics() ), true ) ) { $own[] = $name; update_option( 'bb_studio_topics', $own, false ); }
		out( array( 'topics' => studio_topics() ) );

	case 'draft':
		/* Makes a WordPress draft from an article. Never publishes. */
		$item = studio_read( item_or_fail( isset( $in['id'] ) ? $in['id'] : 0 ) );
		$was  = $item['article'] ? get_post( $item['article'] ) : null;
		if ( $was && 'trash' !== $was->post_status ) { fail( 'This already has a WordPress draft.', 409 ); }
		if ( '' === trim( $item['script'] ) ) { fail( 'Write the article first.' ); }
		$id = wp_insert_post( wp_slash( array(
			'post_type' => 'post', 'post_status' => 'draft', 'post_title' => $item['title'],
			'post_content' => studio_blocks( $item['script'] ), 'post_excerpt' => $item['description'],
		) ), true );
		if ( is_wp_error( $id ) ) { fail( $id->get_error_message(), 500 ); }
		$item['article'] = $id; $item['rev']++;
		out( array( 'item' => studio_write( $item['id'], $item ), 'articles' => studio_articles() ) );
}
fail( 'Not found', 404 );
