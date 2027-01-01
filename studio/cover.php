<?php
/** ByteBee Studio: one saved cover picture, for signed-in owners only. */
define( 'BB_STUDIO', 1 );
require __DIR__ . '/inc.php';
$post = studio_allowed() ? get_post( isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0 ) : null;
$raw  = $post && STUDIO_TYPE === $post->post_type ? base64_decode( (string) get_post_meta( $post->ID, '_studio_cover', true ), true ) : '';
if ( ! $raw ) { status_header( 404 ); exit; }
header_remove( 'Expires' ); header_remove( 'Pragma' ); header_remove( 'Last-Modified' );
header( 'Cache-Control: private, max-age=2592000, immutable' );
header( 'Content-Type: image/jpeg' );
echo $raw; // phpcs:ignore -- checked to be a JPEG when saved.
