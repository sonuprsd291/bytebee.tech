<?php
/**
 * Plugin-free social glimpses:
 * - Latest YouTube videos and Shorts from the channel's public RSS feed (cached 3 hours).
 * - Instagram reels from a list of reel links (Customizer), shown with Instagram's own embed.
 */
defined( 'ABSPATH' ) || exit;

define( 'BYTEBEE_YT_CHANNEL', 'UCsrYg_2zOlteaprRl6xOa8A' );

/** @return array[] Each: id, title, url, date (timestamp), short (bool). */
function bytebee_youtube_videos() {
	$channel = get_theme_mod( 'bytebee_youtube_channel_id', BYTEBEE_YT_CHANNEL );
	if ( ! $channel ) {
		return array();
	}
	$key    = 'bytebee_yt_' . md5( $channel );
	$cached = get_transient( $key );
	if ( is_array( $cached ) ) {
		return $cached;
	}
	$videos = array();
	$res    = wp_remote_get( 'https://www.youtube.com/feeds/videos.xml?channel_id=' . rawurlencode( $channel ), array( 'timeout' => 8 ) );
	if ( ! is_wp_error( $res ) && 200 === wp_remote_retrieve_response_code( $res ) && function_exists( 'simplexml_load_string' ) ) {
		$prev = libxml_use_internal_errors( true );
		$xml  = simplexml_load_string( wp_remote_retrieve_body( $res ) );
		libxml_use_internal_errors( $prev );
		if ( $xml ) {
			foreach ( $xml->entry as $e ) {
				$yt   = $e->children( 'http://www.youtube.com/xml/schemas/2015' );
				$href = (string) $e->link['href'];
				$videos[] = array(
					'id'    => (string) $yt->videoId,
					'title' => (string) $e->title,
					'url'   => $href,
					'date'  => strtotime( (string) $e->published ),
					'short' => false !== strpos( $href, '/shorts/' ),
				);
			}
		}
	}
	// Cache failures briefly so a YouTube hiccup never slows every page.
	set_transient( $key, $videos, $videos ? 3 * HOUR_IN_SECONDS : 15 * MINUTE_IN_SECONDS );
	return $videos;
}

/** Instagram reel/post shortcodes from the Customizer list. */
function bytebee_instagram_codes( $limit = 4 ) {
	$default = "https://www.instagram.com/reel/DfEe5juhWWf/\nhttps://www.instagram.com/reel/DeY-Pk5hBJJ/\nhttps://www.instagram.com/reel/DeJaohlB6St/\nhttps://www.instagram.com/reel/Dd6OS_9hNBw/";
	$raw     = get_theme_mod( 'bytebee_instagram_posts', $default );
	$codes   = array();
	foreach ( preg_split( '/\s+/', (string) $raw ) as $line ) {
		if ( preg_match( '#instagram\.com/(?:[^/]+/)?(p|reel)/([\w-]+)#', $line, $m ) ) {
			$codes[] = array( $m[1], $m[2] );
		}
	}
	return array_slice( $codes, 0, $limit );
}

function bytebee_video_card( $v, $class = '' ) {
	printf(
		'<a class="yt %5$s" href="%1$s" target="_blank" rel="noopener" data-yt="%2$s"><span class="yt-frame"><img src="https://i.ytimg.com/vi/%2$s/%3$s.jpg" alt="" loading="lazy" decoding="async"><span class="yt-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></span><span class="yt-title">%4$s</span><span class="time">%6$s</span></a>',
		esc_url( $v['url'] ),
		esc_attr( $v['id'] ),
		$v['short'] ? 'oar2' : 'hqdefault',
		esc_html( html_entity_decode( $v['title'], ENT_QUOTES ) ),
		esc_attr( $class ),
		esc_html( sprintf( __( '%s ago', 'bytebee' ), human_time_diff( $v['date'] ) ) )
	);
}

/** The "From our channels" section. Renders nothing if there is nothing to show. */
function bytebee_social_glimpse() {
	$videos = bytebee_youtube_videos();
	$long   = array_values( array_filter( $videos, function ( $v ) { return ! $v['short']; } ) );
	$shorts = array_values( array_filter( $videos, function ( $v ) { return $v['short']; } ) );
	$ig     = bytebee_instagram_codes( 4 );
	if ( ! $long && ! $shorts && ! $ig ) {
		return;
	}
	$yt_url = bytebee_social_url( 'youtube' );
	$ig_url = bytebee_social_url( 'instagram' );
	?>
	<section class="section on-dark glimpse" id="watch">
		<div class="wrap">
			<div class="sec-head">
				<h2><span class="hex" aria-hidden="true"></span><?php esc_html_e( 'Watch ByteBee', 'bytebee' ); ?></h2>
				<div class="actions"><?php echo bytebee_follow_buttons(); // phpcs:ignore ?></div>
			</div>

			<?php if ( $long ) : ?>
				<div class="glimpse-head"><h3><?php esc_html_e( 'Latest videos', 'bytebee' ); ?></h3><?php if ( $yt_url ) : ?><a class="link-arrow" href="<?php echo esc_url( $yt_url ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'All videos', 'bytebee' ); ?> <?php echo bytebee_icon( 'arrow' ); // phpcs:ignore ?></a><?php endif; ?></div>
				<div class="yt-grid">
					<?php
					foreach ( array_slice( $long, 0, 5 ) as $i => $v ) {
						bytebee_video_card( $v, 0 === $i ? 'yt--lead' : '' );
					}
					?>
				</div>
			<?php endif; ?>

			<?php if ( $shorts || $ig ) : ?>
				<div class="glimpse-head"><h3><?php esc_html_e( 'Shorts and reels', 'bytebee' ); ?></h3><?php if ( $ig_url ) : ?><a class="link-arrow" href="<?php echo esc_url( $ig_url ); ?>" target="_blank" rel="noopener"><?php echo esc_html( bytebee_handle() ); ?> <?php echo bytebee_icon( 'arrow' ); // phpcs:ignore ?></a><?php endif; ?></div>
				<div class="reels">
					<?php
					foreach ( array_slice( $shorts, 0, 4 ) as $v ) {
						bytebee_video_card( $v, 'yt--short' );
					}
					foreach ( $ig as $c ) {
						printf(
							'<div class="ig-reel"><iframe src="https://www.instagram.com/%1$s/%2$s/embed/" title="%3$s" loading="lazy" allowtransparency="true" scrolling="no"></iframe></div>',
							esc_attr( $c[0] ),
							esc_attr( $c[1] ),
							esc_attr__( 'ByteBee on Instagram', 'bytebee' )
						);
					}
					?>
				</div>
			<?php endif; ?>
		</div>
	</section>
	<?php
}

/** Clear the YouTube cache when the channel setting changes. */
add_action( 'customize_save_after', function () {
	delete_transient( 'bytebee_yt_' . md5( get_theme_mod( 'bytebee_youtube_channel_id', BYTEBEE_YT_CHANNEL ) ) );
} );
