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

/** "3 hours ago" for recent posts, the date after a week. */
function bytebee_when( $post = null ) {
	$t = get_post_time( 'U', true, $post );
	$d = time() - $t;
	$label = $d < WEEK_IN_SECONDS && $d >= 0 ? sprintf( __( '%s ago', 'bytebee' ), human_time_diff( $t ) ) : get_the_date( 'j M Y', $post );
	return sprintf( '<time class="time" datetime="%s">%s</time>', esc_attr( get_the_date( 'c', $post ) ), esc_html( $label ) );
}

function bytebee_kicker( $post = null, $tag = 'span' ) {
	$c = bytebee_primary_category( $post );
	if ( ! $c || 'uncategorized' === $c->slug ) {
		return '';
	}
	$slug = $c->slug;
	if ( $c->parent ) {
		$p = get_category( $c->parent );
		$slug = $c->slug . ' cat-' . $p->slug;
	}
	return sprintf( '<%1$s class="kicker cat-%2$s">%3$s</%1$s>', tag_escape( $tag ), esc_attr( $slug ), esc_html( $c->name ) );
}

function bytebee_icon( $name ) {
	$i = array(
		'search'   => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
		'menu'     => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
		'arrow'    => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
		'whatsapp' => '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.8 14.2c-.2.7-1.4 1.3-2 1.4-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5.1-4.5-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.8-.1 1.5z"/></svg>',
		'x'        => '<svg viewBox="0 0 24 24"><path d="M17.8 2h3.3l-7.2 8.3L22.4 22h-6.6l-5.2-6.8L4.6 22H1.3l7.7-8.8L.9 2h6.8l4.7 6.2L17.8 2zm-1.1 18h1.8L6.9 3.9H5L16.7 20z"/></svg>',
		'facebook' => '<svg viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z"/></svg>',
		'linkedin' => '<svg viewBox="0 0 24 24"><path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.5V9h3.6v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z"/></svg>',
		'link'     => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
		'youtube'  => '<svg viewBox="0 0 24 24"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9l5.8 3.1-5.8 3.1z"/></svg>',
		'instagram' => '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM21.9 7.1c-.1-1.6-.4-3-1.6-4.2S17.6 1.4 16 1.3C14.3 1.2 9.7 1.2 8 1.3c-1.6.1-3 .4-4.2 1.6S2.2 5.5 2.1 7.1C2 8.8 2 13.2 2.1 14.9c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.7.1 6.3.1 8 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.7.1-6.1 0-7.8z"/></svg>',
	);
	return isset( $i[ $name ] ) ? $i[ $name ] : '';
}

/** Line icons for topic tiles, by category slug. */
function bytebee_topic_icon( $slug ) {
	$p = array(
		'news'     => '<path d="M4 5h13v14H6a2 2 0 0 1-2-2V5zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"/>',
		'reviews'  => '<path d="m12 3 2.6 5.5 6 .8-4.4 4.1 1.1 6L12 16.6 6.7 19.4l1.1-6L3.4 9.3l6-.8z"/>',
		'opinions' => '<path d="M4 5h16v11H9l-5 4z"/>',
		'tech'     => '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
		'gaming'   => '<path d="M7 8h10a4 4 0 0 1 4 4v1a3 3 0 0 1-5.4 1.8L14 13h-4l-1.6 1.8A3 3 0 0 1 3 13v-1a4 4 0 0 1 4-4zM8 10v3M6.5 11.5h3"/>',
		'internet' => '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 6 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-6-3.5-9s1-6.5 3.5-9z"/>',
		'ai'       => '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2"/><circle cx="12" cy="12" r="3.5"/>',
		'android'  => '<path d="M6 10a6 6 0 0 1 12 0v7H6zM8 4l1.5 2.5M16 4l-1.5 2.5M9 12h.01M15 12h.01M6 17v3M18 17v3"/>',
		'apple'    => '<path d="M15 3c-1.5.2-3 1.6-3 3.3 1.6 0 3-1.5 3-3.3zM12 8c-1-.6-2-.9-3-.9C6.5 7.1 4.5 9.3 4.5 12.6c0 4 2.6 8.4 4.6 8.4 1 0 1.8-.6 2.9-.6s1.8.6 2.9.6c1.6 0 3.2-2.7 4.1-5-1.6-.7-2.6-2.2-2.6-4 0-1.6.9-3 2.2-3.7-.8-1.2-2.1-1.8-3.5-1.8-1 0-2 .3-3.1 1.5z"/>',
		'hardware' => '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
		'windows'  => '<path d="M3 5.5 10.5 4.5v7H3zM12 4.3 21 3v8.5h-9zM3 12.5h7.5v7L3 18.5zM12 12.5h9V21l-9-1.3z"/>',
	);
	$d = isset( $p[ $slug ] ) ? $p[ $slug ] : $p['tech'];
	return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $d . '</svg>';
}

/** Top-level categories in editorial order (known sections first). */
function bytebee_top_categories() {
	$order = array( 'news', 'reviews', 'tech', 'gaming', 'opinions', 'internet' );
	$cats  = get_categories( array( 'parent' => 0, 'hide_empty' => false, 'exclude' => (int) get_option( 'default_category' ) ) );
	usort( $cats, function ( $a, $b ) use ( $order ) {
		$x = array_search( $a->slug, $order, true );
		$y = array_search( $b->slug, $order, true );
		$x = false === $x ? 99 : $x;
		$y = false === $y ? 99 : $y;
		return $x === $y ? strcmp( $a->name, $b->name ) : $x - $y;
	} );
	return $cats;
}

/** Category nav for the header when no menu is assigned: parents with their children. */
function bytebee_nav_fallback() {
	echo '<ul>';
	foreach ( bytebee_top_categories() as $c ) {
		$kids = get_categories( array( 'parent' => $c->term_id, 'hide_empty' => false ) );
		printf( '<li class="%s"><a href="%s">%s</a>', $kids ? 'has-kids' : '', esc_url( get_category_link( $c ) ), esc_html( $c->name ) );
		if ( $kids ) {
			echo '<ul class="children">';
			foreach ( $kids as $k ) {
				printf( '<li><a href="%s">%s</a></li>', esc_url( get_category_link( $k ) ), esc_html( $k->name ) );
			}
			echo '</ul>';
		}
		echo '</li>';
	}
	$g = get_page_by_path( 'gadgets' );
	if ( $g ) {
		printf( '<li><a href="%s">%s</a></li>', esc_url( get_permalink( $g ) ), esc_html__( 'Gadget picks', 'bytebee' ) );
	}
	echo '</ul>';
}

function bytebee_social_links() {
	$out = '';
	foreach ( array( 'youtube' => 'YouTube', 'instagram' => 'Instagram', 'x' => 'X', 'facebook' => 'Facebook' ) as $key => $label ) {
		$url = bytebee_social_url( $key );
		if ( $url ) {
			$out .= sprintf( '<a href="%s" rel="noopener me" target="_blank" aria-label="%s">%s</a>', esc_url( $url ), esc_attr( $label ), bytebee_icon( $key ) );
		}
	}
	return $out;
}

/** Gadget cards from inc/gadgets.php. */
/** A small version of a media library picture and its other sizes: array( src, srcset ). Remembered for a week. */
function bytebee_small_image( $url ) {
	static $map = null, $new = false;
	if ( null === $map ) {
		$map = get_transient( 'bytebee_small_images_3' );
		$map = is_array( $map ) ? $map : array();
		add_action( 'shutdown', function () use ( &$map, &$new ) {
			if ( $new ) {
				set_transient( 'bytebee_small_images_3', $map, WEEK_IN_SECONDS );
			}
		} );
	}
	if ( ! isset( $map[ $url ] ) ) {
		$id          = attachment_url_to_postid( $url );
		$small       = $id ? wp_get_attachment_image_url( $id, 'medium' ) : '';
		$map[ $url ] = array( $small ? $small : $url, $id ? (string) wp_get_attachment_image_srcset( $id, 'medium' ) : '' );
		$new         = true;
	}
	return $map[ $url ];
}

function bytebee_gadget_cards( $items, $eager = 0 ) {
	$uploads = wp_get_upload_dir();
	foreach ( array_values( $items ) as $n => $g ) {
		$img = preg_match( '#^https?://#', $g['image'] ) ? $g['image'] : trailingslashit( $uploads['baseurl'] ) . ltrim( $g['image'], '/' );
		list( $img, $set ) = bytebee_small_image( $img );
		printf(
			'<a class="gadget" href="%1$s" target="_blank" rel="sponsored noopener"><div class="gadget-img"><img src="%2$s"%7$s alt="%3$s" %8$s decoding="async" width="400" height="400"></div><div class="gadget-body"><p class="gadget-name">%4$s</p><div class="gadget-foot"><span class="gadget-price">%5$s</span><span class="gadget-store">%6$s</span></div></div></a>',
			esc_url( $g['url'] ),
			esc_url( $img ),
			esc_attr( $g['alt'] ),
			esc_html( $g['name'] ),
			esc_html( $g['price'] ),
			esc_html( $g['store'] ? sprintf( __( 'Buy on %s', 'bytebee' ), $g['store'] ) : __( 'Buy now', 'bytebee' ) ),
			$set ? ' srcset="' . esc_attr( $set ) . '" sizes="(max-width: 520px) 38vw, 230px"' : '',
			$n < $eager ? 'loading="eager"' . ( 0 === $n ? ' fetchpriority="high"' : '' ) : 'loading="lazy"'
		);
	}
}

/** Add ids to h2s in posts and collect them for the table of contents. */
$GLOBALS['bytebee_toc'] = array();
add_filter( 'the_content', function ( $html ) {
	if ( ! is_singular( 'post' ) || ! in_the_loop() ) {
		return $html;
	}
	$used = array();
	return preg_replace_callback( '#<h2([^>]*)>(.*?)</h2>#is', function ( $m ) use ( &$used ) {
		$text = trim( wp_strip_all_tags( $m[2] ) );
		if ( '' === $text ) {
			return $m[0];
		}
		if ( preg_match( '/id=["\']([^"\']+)/', $m[1], $idm ) ) {
			$id = $idm[1];
			$attrs = $m[1];
		} else {
			$id = sanitize_title( $text );
			$id = $id ? $id : 'section';
			$base = $id;
			$n = 2;
			while ( isset( $used[ $id ] ) ) {
				$id = $base . '-' . $n++;
			}
			$attrs = $m[1] . ' id="' . esc_attr( $id ) . '"';
		}
		$used[ $id ] = true;
		$GLOBALS['bytebee_toc'][] = array( $id, $text );
		return '<h2' . $attrs . '>' . $m[2] . '</h2>';
	}, $html );
}, 20 );

/** Follow prompt: Instagram and YouTube buttons, whichever have URLs. */
function bytebee_follow_buttons() {
	$out = '';
	$yt  = bytebee_social_url( 'youtube' );
	$ig  = bytebee_social_url( 'instagram' );
	if ( $yt ) {
		$out .= sprintf( '<a class="btn btn-yt" href="%s" target="_blank" rel="noopener me">%s %s</a>', esc_url( $yt ), bytebee_icon( 'youtube' ), esc_html__( 'Subscribe on YouTube', 'bytebee' ) );
	}
	if ( $ig ) {
		$out .= sprintf( '<a class="btn btn-ig" href="%s" target="_blank" rel="noopener me">%s %s</a>', esc_url( $ig ), bytebee_icon( 'instagram' ), esc_html__( 'Follow on Instagram', 'bytebee' ) );
	}
	return $out;
}

function bytebee_handle() {
	$ig = bytebee_social_url( 'instagram' );
	return $ig && preg_match( '#instagram\.com/([^/?]+)#', $ig, $m ) ? '@' . $m[1] : '@bytebee.tech';
}

/** ByteBee's own apps, each on its own subdomain. */
function bytebee_apps() {
	return array(
		'Joyzo'   => 'https://joyzo.bytebee.tech/',
		'Quad Up' => 'https://quadup.bytebee.tech/',
	);
}

/** One promo box per app. Both apps are ByteBee's own, and the boxes say so. */
function bytebee_app_boxes() {
	$text = array(
		'Joyzo'   => array( __( 'Voice rooms and party games with friends', 'bytebee' ), __( 'Talk live and play Ludo or Snakes & Ladders from different places. Free for Android, now in review on Google Play.', 'bytebee' ) ),
		'Quad Up' => array( __( '17 games for 1 to 4 players on one phone', 'bytebee' ), __( 'Carrom, racing, tanks and more, with or without internet. Now in review on Google Play.', 'bytebee' ) ),
	);
	$out = '';
	foreach ( bytebee_apps() as $name => $url ) {
		$out .= sprintf(
			'<aside class="follow-box app-box"><div><small>%s</small><strong>%s: %s</strong><p>%s</p></div><div class="actions"><a class="btn btn-bee" href="%s">%s</a><a class="btn btn-line" href="%s">%s</a></div></aside>',
			esc_html__( 'Made by ByteBee', 'bytebee' ), esc_html( $name ), esc_html( $text[ $name ][0] ), esc_html( $text[ $name ][1] ), esc_url( $url ), esc_html( sprintf( __( 'See %s', 'bytebee' ), $name ) ), esc_url( home_url( '/apps/' ) ), esc_html__( 'Become a tester', 'bytebee' )
		);
	}
	return '<div class="app-boxes">' . $out . '</div>';
}
