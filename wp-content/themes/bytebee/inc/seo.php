<?php
/**
 * Basic SEO and social tags, so the site doesn't need an SEO plugin.
 * Steps aside automatically if a dedicated SEO plugin is active.
 */
defined( 'ABSPATH' ) || exit;

function bytebee_seo_plugin_active() {
	return defined( 'AIOSEO_VERSION' ) || defined( 'WPSEO_VERSION' ) || defined( 'RANK_MATH_VERSION' ) || defined( 'SEOPRESS_VERSION' ) || class_exists( 'The_SEO_Framework\Load' );
}

/** A scheduled post is last edited before it goes live, so never report a change older than the publish date. */
function bytebee_modified() {
	return get_post_time( 'U', true ) > get_post_modified_time( 'U', true ) ? get_the_date( 'c' ) : get_the_modified_date( 'c' );
}

function bytebee_description() {
	if ( is_front_page() ) {
		$text = get_bloginfo( 'description' ) ? get_bloginfo( 'description' ) : bytebee_mod( 'bytebee_hero_text', 'Phone launches, India prices, reviews and plain-language tech explainers for buyers in India.' );
	} elseif ( is_singular() ) {
		$post = get_queried_object();
		$meta = is_single() ? get_post_meta( $post->ID, 'bytebee_meta_description', true ) : '';
		$text = $meta ? $meta : ( has_excerpt( $post ) ? get_the_excerpt( $post ) : wp_strip_all_tags( strip_shortcodes( $post->post_content ) ) );
	} elseif ( is_category() || is_tag() || is_tax() ) {
		$intro = is_category() && function_exists( 'bytebee_topic_intro' ) ? bytebee_topic_intro( get_queried_object()->slug ) : '';
		$text  = term_description() ? term_description() : ( $intro ? $intro : sprintf( 'Latest %s news, reviews and guides from %s.', single_term_title( '', false ), get_bloginfo( 'name' ) ) );
	} else {
		$text = get_bloginfo( 'description' ) ? get_bloginfo( 'description' ) : bytebee_mod( 'bytebee_hero_text', '' );
	}
	$text = trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( (string) $text ) ) );
	return wp_html_excerpt( $text, 158, '…' );
}

add_action( 'wp_head', function () {
	if ( bytebee_seo_plugin_active() ) {
		return;
	}
	$desc  = bytebee_description();
	$title = wp_get_document_title();
	$url   = is_singular() ? get_permalink() : ( is_front_page() ? home_url( '/' ) : '' );
	if ( ! $url && ( is_category() || is_tag() || is_tax() ) ) {
		$url = get_term_link( get_queried_object() );
	}
	$image = '';
	if ( is_singular() && has_post_thumbnail() ) {
		$image = get_the_post_thumbnail_url( null, 'large' );
	} elseif ( has_custom_logo() ) {
		$image = wp_get_attachment_image_url( get_theme_mod( 'custom_logo' ), 'full' );
	}

	echo "\n<!-- ByteBee SEO -->\n";
	if ( $desc ) {
		printf( "<meta name=\"description\" content=\"%s\">\n", esc_attr( $desc ) );
	}
	remove_action( 'wp_head', 'rel_canonical' );
	if ( ( is_singular() || is_front_page() ) && ! is_404() && $url ) {
		printf( "<link rel=\"canonical\" href=\"%s\">\n", esc_url( $url ) );
	} elseif ( ( is_category() || is_tag() ) && ! is_paged() && $url && ! is_wp_error( $url ) ) {
		printf( "<link rel=\"canonical\" href=\"%s\">\n", esc_url( $url ) );
	}
	$og = array(
		'og:site_name'   => get_bloginfo( 'name' ),
		'og:locale'      => 'en_IN',
		'og:type'        => is_single() ? 'article' : 'website',
		'og:title'       => is_single() ? wp_strip_all_tags( get_the_title() ) : $title,
		'og:description' => $desc,
		'og:url'         => is_wp_error( $url ) ? '' : $url,
		'og:image'       => $image,
		'twitter:card'   => $image ? 'summary_large_image' : 'summary',
	);
	foreach ( $og as $prop => $val ) {
		if ( $val ) {
			$attr = 0 === strpos( $prop, 'twitter:' ) ? 'name' : 'property';
			printf( "<meta %s=\"%s\" content=\"%s\">\n", $attr, esc_attr( $prop ), esc_attr( $val ) );
		}
	}
	if ( is_single() ) {
		printf( "<meta property=\"article:published_time\" content=\"%s\">\n", esc_attr( get_the_date( 'c' ) ) );
		printf( "<meta property=\"article:modified_time\" content=\"%s\">\n", esc_attr( bytebee_modified() ) );
	}

	$org = array(
		'@type' => 'Organization',
		'@id'   => home_url( '/#org' ),
		'name'  => get_bloginfo( 'name' ),
		'url'   => home_url( '/' ),
		'email' => 'bytebee.tech291@gmail.com',
		'sameAs' => array( 'https://www.youtube.com/@bytebee_tech', 'https://www.instagram.com/bytebee.tech/' ),
	);
	if ( has_custom_logo() ) {
		$org['logo'] = wp_get_attachment_image_url( get_theme_mod( 'custom_logo' ), 'full' );
	}
	$graph = array(
		$org,
		array(
			'@type'           => 'WebSite',
			'@id'             => home_url( '/#website' ),
			'url'             => home_url( '/' ),
			'name'            => get_bloginfo( 'name' ),
			'publisher'       => array( '@id' => home_url( '/#org' ) ),
			'potentialAction' => array(
				'@type'       => 'SearchAction',
				'target'      => home_url( '/?s={search_term_string}' ),
				'query-input' => 'required name=search_term_string',
			),
		),
	);
	if ( is_single() ) {
		$article = array(
			'@type'            => in_category( 'news' ) ? 'NewsArticle' : 'Article',
			'headline'         => wp_strip_all_tags( get_the_title() ),
			'description'      => $desc,
			'datePublished'    => get_the_date( 'c' ),
			'dateModified'     => bytebee_modified(),
			'mainEntityOfPage' => get_permalink(),
			'author'           => array( '@type' => 'Person', 'name' => get_the_author_meta( 'display_name', get_post_field( 'post_author' ) ), 'url' => get_page_by_path( 'about' ) ? get_permalink( get_page_by_path( 'about' ) ) : get_author_posts_url( (int) get_post_field( 'post_author' ) ) ),
			'publisher'        => array( '@id' => home_url( '/#org' ) ),
		);
		if ( $image ) {
			$article['image'] = array( get_the_post_thumbnail_url( null, 'full' ) ? get_the_post_thumbnail_url( null, 'full' ) : $image );
		}
		$section = bytebee_primary_category();
		if ( $section ) {
			$article['articleSection'] = $section->name;
		}
		$keyword = get_post_meta( get_the_ID(), 'bytebee_focus_keyword', true );
		if ( $keyword ) {
			$article['keywords'] = $keyword;
		}
		$article['inLanguage']          = 'en-IN';
		$article['isAccessibleForFree'] = true;
		$graph[] = $article;
	}
	$trail = function_exists( 'bytebee_breadcrumbs' ) ? bytebee_breadcrumbs() : array();
	if ( $trail ) {
		$items = array();
		foreach ( $trail as $i => $crumb ) {
			$items[] = array( '@type' => 'ListItem', 'position' => $i + 1, 'name' => html_entity_decode( $crumb[0], ENT_QUOTES | ENT_HTML5, 'UTF-8' ), 'item' => $crumb[1] );
		}
		$graph[] = array( '@type' => 'BreadcrumbList', 'itemListElement' => $items );
	}
	printf( "<script type=\"application/ld+json\">%s</script>\n", wp_json_encode( array( '@context' => 'https://schema.org', '@graph' => $graph ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) );
}, 2 );

/* The site is written in Indian English for readers in India. */
add_filter( 'language_attributes', function ( $attrs ) {
	return is_admin() ? $attrs : preg_replace( '/lang="[^"]*"/', 'lang="en-IN"', $attrs );
} );

/* One author, one author page: /about/. The archive address also showed the account name. */
add_filter( 'author_link', function ( $link ) {
	$about = get_page_by_path( 'about' );
	return $about ? get_permalink( $about ) : $link;
} );
add_action( 'template_redirect', function () {
	if ( ( is_author() || isset( $_GET['author'] ) ) && ! is_admin() && get_page_by_path( 'about' ) ) { // phpcs:ignore
		wp_safe_redirect( get_permalink( get_page_by_path( 'about' ) ), 301 );
		exit;
	}
}, 1 );
add_filter( 'wp_sitemaps_add_provider', function ( $provider, $name ) {
	return 'users' === $name ? false : $provider;
}, 10, 2 );

/* ads.txt tells ad buyers that Google AdSense may sell this site's ads. The number is public in every page's ad code. */
add_action( 'init', function () {
	if ( '/ads.txt' === wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? $_SERVER['REQUEST_URI'] : '', PHP_URL_PATH ) ) { // phpcs:ignore
		header( 'Content-Type: text/plain; charset=utf-8' );
		echo "google.com, pub-5498366102611332, DIRECT, f08c47fec0942fa0\n";
		exit;
	}
} );

add_filter( 'wp_headers', function ( $headers ) {
	$headers['X-Content-Type-Options'] = 'nosniff';
	$headers['Referrer-Policy']        = 'strict-origin-when-cross-origin';
	$headers['X-Frame-Options']        = 'SAMEORIGIN';
	return $headers;
} );

/* WordPress sometimes misses a scheduled post. Every five minutes, a visit publishes any post that is overdue. */
add_action( 'init', function () {
	if ( wp_installing() || get_transient( 'bytebee_schedule_check' ) ) {
		return;
	}
	set_transient( 'bytebee_schedule_check', 1, 5 * MINUTE_IN_SECONDS );
	global $wpdb;
	$late = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_status = 'future' AND post_type = 'post' AND post_date_gmt > '2000-01-01' AND post_date_gmt <= %s LIMIT 5", gmdate( 'Y-m-d H:i:s', time() - 2 * MINUTE_IN_SECONDS ) ) );
	array_map( 'wp_publish_post', array_map( 'intval', $late ) );
}, 99 );
