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
const STUDIO_TOPICS  = array( 'Phone review', 'Laptop review', 'Gadget review', 'Audio and wearables', 'Marketplace finds', 'Buying guide', 'Tech news', 'Updates', 'AI', 'How-to and fixes', 'Gaming and apps', 'Opinion' );
/* Text fields and the most characters each may hold. */
const STUDIO_TEXT = array(
	'title' => 200, 'topic' => 40, 'keyword' => 120, 'hook' => 400, 'script' => 60000, 'description' => 5000,
	'tags' => 500, 'thumb' => 120, 'notes' => 20000, 'link' => 500, 'design' => 400, 'play' => 20, 'review' => 60000, 'why' => 160,
);

/* Registered only while the Studio runs: the website never sees these items. */
register_post_type( STUDIO_TYPE, array( 'public' => false, 'rewrite' => false, 'query_var' => false, 'can_export' => true, 'supports' => array( 'title' ) ) );

nocache_headers();
header( 'X-Robots-Tag: noindex, nofollow' );
header( 'X-Frame-Options: DENY' );
header( 'Referrer-Policy: strict-origin-when-cross-origin' );
header( "Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https://bytebee.tech https://i.ytimg.com data: blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" );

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
	foreach ( array( 'date', 'due' ) as $k ) {   /* due: the last day a time-sensitive idea is worth posting. */
		$date      = isset( $in[ $k ] ) && is_scalar( $in[ $k ] ) ? (string) $in[ $k ] : '';
		$out[ $k ] = preg_match( '/^(\d{4})-(\d\d)-(\d\d)$/', $date, $m ) && checkdate( (int) $m[2], (int) $m[3], (int) $m[1] ) ? $date : '';
	}
	foreach ( array( 'parent', 'article', 'rev', 'cover' ) as $k ) { $out[ $k ] = isset( $in[ $k ] ) ? absint( $in[ $k ] ) : 0; }
	$out['key']  = isset( $in['key'] ) ? sanitize_key( $in['key'] ) : '';
	$out['star'] = ! empty( $in['star'] );
	foreach ( array( 'done' => 80, 'shots' => 200 ) as $k => $max ) {
		$out[ $k ] = array();
		foreach ( isset( $in[ $k ] ) && is_array( $in[ $k ] ) ? array_slice( $in[ $k ], 0, 100 ) : array() as $t ) {
			if ( is_string( $t ) ) { $out[ $k ][] = mb_substr( $t, 0, $max ); }
		}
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

/* How many of each format the owner wants to post in a week (0 hides that goal), what share should be reviews, and the script language. */
function studio_goals( $in = null ) {
	$in  = null === $in ? get_option( 'bb_studio_goals', array() ) : $in;
	$out = array();
	foreach ( array( 'video' => 1, 'short' => 3, 'article' => 0, 'reviews' => 65, 'hinglish' => 1 ) as $k => $n ) { $out[ $k ] = is_array( $in ) && isset( $in[ $k ] ) ? min( 'reviews' === $k ? 100 : 50, absint( $in[ $k ] ) ) : $n; }
	return $out;
}

/* What the owner said about their gadgets and filming gear. Private: kept in WordPress, never in a file. */
function studio_gear( $add = array() ) {
	$all = get_option( 'bb_studio_gear', array() );
	$all = is_array( $all ) ? $all : array();
	foreach ( array_slice( $add, 0, 100 ) as $g ) {
		if ( ! is_array( $g ) ) { continue; }
		$k = isset( $g['k'] ) && is_string( $g['k'] ) ? substr( sanitize_key( $g['k'] ), 0, 40 ) : '';
		if ( ! $k || ( ! isset( $all[ $k ] ) && count( $all ) >= 400 ) ) { continue; }
		$row = array();
		foreach ( array( 'n' => 120, 't' => 20, 'slot' => 30, 'price' => 12, 'note' => 1000 ) as $f => $max ) { $row[ $f ] = isset( $g[ $f ] ) && is_scalar( $g[ $f ] ) ? mb_substr( trim( wp_check_invalid_utf8( (string) $g[ $f ] ) ), 0, $max ) : ''; }
		$row['s']     = isset( $g['s'] ) && in_array( $g['s'], array( 'own', 'ask', 'no' ), true ) ? $g['s'] : 'own';
		$row['since'] = isset( $g['since'] ) && is_string( $g['since'] ) && preg_match( '/^\d{4}-\d\d-\d\d$/', $g['since'] ) ? $g['since'] : '';
		if ( '' !== $row['n'] ) { $all[ $k ] = $row; }
	}
	if ( $add ) { update_option( 'bb_studio_gear', $all, false ); }
	return (object) $all;
}

/* The newest videos the app has read from the channel, without asking YouTube again. */
function studio_recent() {
	$c = get_transient( 'studio_channel' );
	$c = is_array( $c ) && ! empty( $c['videos'] ) ? $c : get_option( 'bb_studio_channel' );
	return is_array( $c ) && isset( $c['videos'] ) ? $c['videos'] : array();
}

/* ---------- ideas feed: public RSS, headlines and links only ---------- */
const STUDIO_FEEDS = array(
	array( 'news', 'Gadgets 360', 'https://feeds.feedburner.com/gadgets360-latest' ),
	array( 'news', 'GSMArena', 'https://www.gsmarena.com/rss-news-reviews.php3' ),
	array( 'news', 'FoneArena', 'https://www.fonearena.com/blog/feed/' ),
	array( 'news', 'Beebom', 'https://beebom.com/feed/' ),
	array( 'updates', '9to5Google', 'https://9to5google.com/feed/' ),
	array( 'updates', 'Android Authority', 'https://www.androidauthority.com/feed/' ),
	array( 'updates', 'Windows Blog', 'https://blogs.windows.com/feed/' ),
	array( 'ai', 'OpenAI', 'https://openai.com/news/rss.xml' ),
	array( 'ai', 'Google AI', 'https://blog.google/technology/ai/rss/' ),
	array( 'ai', 'TechCrunch AI', 'https://techcrunch.com/category/artificial-intelligence/feed/' ),
	array( 'makers', 'Mrwhosetheboss', 'https://www.youtube.com/feeds/videos.xml?channel_id=UCMiJRAwDNSNzuYeN2uWa0pA' ),
	array( 'makers', 'Beebom', 'https://www.youtube.com/feeds/videos.xml?channel_id=UCvpfclapgcuJo0M_x65pfRw' ),
	array( 'makers', 'TechWiser', 'https://www.youtube.com/feeds/videos.xml?channel_id=UCdp6GUwjKscp5ST4M4WgIpw' ),
	array( 'makers', 'Sillycorns', 'https://www.youtube.com/feeds/videos.xml?channel_id=UCKk9JCBLDy6bOp5cUAQYrUQ' ),
	array( 'makers', 'Trakin Tech', 'https://www.youtube.com/feeds/videos.xml?channel_id=UCEPL07qzVsOcHd3sMUws65g' ),
	array( 'makers', 'Geekyranjit', 'https://www.youtube.com/feeds/videos.xml?channel_id=UCO2WJZKQoDW4Te6NHx4KfTg' ),
	array( 'trends', 'Google Trends India', 'https://trends.google.com/trending/rss?geo=IN' ),
);

function studio_parse( $body, $limit ) {
	$prev = libxml_use_internal_errors( true );
	$xml  = simplexml_load_string( $body, 'SimpleXMLElement', LIBXML_NONET | LIBXML_NOCDATA );
	libxml_clear_errors();
	libxml_use_internal_errors( $prev );
	if ( ! $xml ) { return array(); }
	$text = function ( $x ) { return mb_substr( trim( preg_replace( '/\s+/u', ' ', wp_strip_all_tags( html_entity_decode( (string) $x, ENT_QUOTES | ENT_HTML5, 'UTF-8' ) ) ) ), 0, 200 ); };
	$out  = array();
	foreach ( isset( $xml->channel->item ) ? $xml->channel->item : $xml->entry as $e ) {
		$link = trim( (string) $e->link );
		$link = $link ? $link : (string) $e->link['href'];
		$date = strtotime( (string) ( $e->pubDate ? $e->pubDate : ( $e->published ? $e->published : $e->updated ) ) );
		$row  = array( 'title' => $text( $e->title ), 'url' => preg_match( '#^https?://#', $link ) ? esc_url_raw( $link ) : '', 'at' => $date ? $date : 0 );
		$ht   = $e->children( 'https://trends.google.com/trending/rss' );
		if ( $ht && isset( $ht->approx_traffic ) ) {
			$row['traffic'] = $text( $ht->approx_traffic );
			if ( isset( $ht->news_item[0] ) ) {
				$row['about'] = $text( $ht->news_item[0]->news_item_title );
				$u            = (string) $ht->news_item[0]->news_item_url;
				$row['url']   = preg_match( '#^https?://#', $u ) ? esc_url_raw( $u ) : '';
			}
		}
		$id = (string) $e->children( 'http://www.youtube.com/xml/schemas/2015' )->videoId;
		if ( preg_match( '/^[\w-]{11}$/', $id ) ) {
			$stats = $e->children( 'http://search.yahoo.com/mrss/' )->group->community->statistics;
			$row  += array( 'video' => $id, 'short' => false !== strpos( $row['url'], '/shorts/' ), 'views' => $stats ? (int) $stats->attributes()['views'] : 0 );
		}
		if ( $row['title'] ) { $out[] = $row; }
		if ( count( $out ) >= $limit ) { break; }
	}
	return $out;
}

/* Each feed is kept for 30 minutes. When one fails, its last good copy is used for a day. */
function studio_radar( $report = false ) {
	$need = array(); $got = array(); $note = array();
	foreach ( STUDIO_FEEDS as $n => $f ) {
		$got[ $n ] = get_transient( 'studio_feed_' . md5( $f[2] ) );
		if ( ! is_array( $got[ $n ] ) || $report ) { $need[ $n ] = array( 'url' => $f[2], 'type' => 'GET', 'headers' => array( 'Accept' => 'application/rss+xml, application/xml, text/xml, */*' ) ); }
	}
	if ( $need ) {
		/* YouTube refuses several requests at once, so its channels are read one after another. */
		$tube = array_filter( $need, function ( $r ) { return false !== strpos( $r['url'], '//www.youtube.com/' ); } );
		try {
			$res = WpOrg\Requests\Requests::request_multiple( array_diff_key( $need, $tube ), array( 'timeout' => 10, 'connect_timeout' => 5, 'useragent' => 'Mozilla/5.0 (compatible; ByteBeeStudio; RSS reader)', 'verify' => ABSPATH . WPINC . '/certificates/ca-bundle.crt' ) );
		} catch ( Throwable $e ) { $res = array(); }
		foreach ( $tube as $n => $r ) { $res[ $n ] = wp_remote_get( $r['url'], array( 'timeout' => 6 ) ); }
		foreach ( $need as $n => $x ) {
			$r    = isset( $res[ $n ] ) ? $res[ $n ] : null;
			$code = $r instanceof WpOrg\Requests\Response ? $r->status_code : (int) ( is_array( $r ) ? wp_remote_retrieve_response_code( $r ) : 0 );
			$rows = 200 === $code ? studio_parse( is_array( $r ) ? wp_remote_retrieve_body( $r ) : $r->body, 20 ) : array();
			$key  = md5( STUDIO_FEEDS[ $n ][2] );
			if ( $rows ) { set_transient( 'studio_last_' . $key, $rows, isset( $tube[ $n ] ) ? WEEK_IN_SECONDS : DAY_IN_SECONDS ); } else { $rows = get_transient( 'studio_last_' . $key ); $rows = is_array( $rows ) ? $rows : array(); }
			if ( ! $rows && 'makers' === STUDIO_FEEDS[ $n ][0] ) { $rows = (array) ( json_decode( (string) file_get_contents( __DIR__ . '/makers.json' ), true )[ STUDIO_FEEDS[ $n ][1] ] ?? array() ); }
			set_transient( 'studio_feed_' . $key, $rows, 200 === $code ? ( isset( $tube[ $n ] ) ? 120 : 30 ) * MINUTE_IN_SECONDS : 10 * MINUTE_IN_SECONDS );
			$got[ $n ] = $rows;
			$note[]    = STUDIO_FEEDS[ $n ][1] . ' ' . $code . ' (' . count( $rows ) . ')';
		}
	}
	if ( $report ) { return $note; }
	$out = array();
	foreach ( $got as $n => $rows ) {
		foreach ( $rows as $row ) { $out[] = $row + array( 'kind' => STUDIO_FEEDS[ $n ][0], 'source' => STUDIO_FEEDS[ $n ][1] ); }
	}
	usort( $out, function ( $a, $b ) { return $b['at'] - $a['at']; } );
	return $out;
}

/* ---------- the channel's latest videos, with views, from YouTube's public feed ---------- */
function studio_channel( $fresh = false ) {
	$id     = defined( 'BYTEBEE_YT_CHANNEL' ) ? get_theme_mod( 'bytebee_youtube_channel_id', BYTEBEE_YT_CHANNEL ) : '';
	$cached = get_transient( 'studio_channel' );
	if ( is_array( $cached ) && ! $fresh ) { return $cached; }
	$out = array( 'videos' => array(), 'since' => '', 'ok' => false );
	$res = $id ? wp_remote_get( 'https://www.youtube.com/feeds/videos.xml?channel_id=' . rawurlencode( $id ), array( 'timeout' => 10 ) ) : null;
	if ( $res && 200 === wp_remote_retrieve_response_code( $res ) ) {
		$prev = libxml_use_internal_errors( true );
		$xml  = simplexml_load_string( wp_remote_retrieve_body( $res ), 'SimpleXMLElement', LIBXML_NONET );
		libxml_clear_errors();
		libxml_use_internal_errors( $prev );
		foreach ( $xml ? $xml->entry : array() as $e ) {
			$stats = $e->children( 'http://search.yahoo.com/mrss/' )->group->community;
			$out['videos'][] = array(
				'id'    => (string) $e->children( 'http://www.youtube.com/xml/schemas/2015' )->videoId,
				'title' => (string) $e->title,
				'date'  => wp_date( 'Y-m-d', strtotime( (string) $e->published ) ),
				'short' => false !== strpos( (string) $e->link['href'], '/shorts/' ),
				'views' => isset( $stats->statistics ) ? (int) $stats->statistics->attributes()['views'] : 0,
				'likes' => isset( $stats->starRating ) ? (int) $stats->starRating->attributes()['count'] : 0,
				'was'   => null,
			);
		}
		$out['ok'] = (bool) $out['videos'];
	}
	if ( $out['ok'] ) {
		/* One count a day, so the app can show what changed in about a week. */
		$log   = get_option( 'bb_studio_views', array() );
		$log   = is_array( $log ) ? $log : array();
		$today = wp_date( 'Y-m-d' );
		if ( ! isset( $log[ $today ] ) ) { $log[ $today ] = array_column( $out['videos'], 'views', 'id' ); ksort( $log ); $log = array_slice( $log, -60, null, true ); update_option( 'bb_studio_views', $log, false ); }
		$week = wp_date( 'Y-m-d', time() - WEEK_IN_SECONDS );
		foreach ( $log as $day => $views ) {
			if ( $day >= $today ) { break; }
			if ( ! $out['since'] || $day <= $week ) { $out['since'] = $day; }
		}
		foreach ( $out['videos'] as &$v ) { if ( $out['since'] && isset( $log[ $out['since'] ][ $v['id'] ] ) ) { $v['was'] = (int) $log[ $out['since'] ][ $v['id'] ]; } }
		unset( $v );
	}
	/* YouTube's feed is down now and then: show the last good copy instead of nothing. */
	if ( $out['ok'] ) { update_option( 'bb_studio_channel', $out, false ); }
	$good = $out['ok'];
	if ( ! $good && is_array( get_option( 'bb_studio_channel' ) ) ) { $out = get_option( 'bb_studio_channel' ); }
	set_transient( 'studio_channel', $out, $good ? 30 * MINUTE_IN_SECONDS : 5 * MINUTE_IN_SECONDS );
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
