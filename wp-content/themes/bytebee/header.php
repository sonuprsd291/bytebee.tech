<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0c0c0d">
<link rel="preload" href="<?php echo esc_url( get_template_directory_uri() . '/assets/fonts/space-grotesk.woff2' ); ?>" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="<?php echo esc_url( get_template_directory_uri() . '/assets/fonts/inter.woff2' ); ?>" as="font" type="font/woff2" crossorigin>
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link screen-reader-text" href="#content"><?php esc_html_e( 'Skip to content', 'bytebee' ); ?></a>

<div class="topbar">
	<div class="wrap">
		<b><?php esc_html_e( 'Trending', 'bytebee' ); ?></b>
		<nav class="trending" aria-label="<?php esc_attr_e( 'Trending stories', 'bytebee' ); ?>">
			<?php
			$trend = get_posts( array( 'numberposts' => 4, 'orderby' => 'comment_count date', 'suppress_filters' => false ) );
			foreach ( $trend as $t ) {
				printf( '<a href="%s">%s</a>', esc_url( get_permalink( $t ) ), esc_html( wp_trim_words( get_the_title( $t ), 9, '…' ) ) );
			}
			?>
		</nav>
		<span class="date"><?php echo esc_html( wp_date( 'l, j F Y' ) ); ?></span>
		<?php $ig = bytebee_social_url( 'instagram' ); $yt = bytebee_social_url( 'youtube' ); ?>
		<?php $apps_page = get_page_by_path( 'apps' ); if ( $apps_page ) : ?><a class="try-apps" href="<?php echo esc_url( get_permalink( $apps_page ) ); ?>"><?php esc_html_e( 'Our apps', 'bytebee' ); ?></a><?php endif; ?>
		<span class="top-follow">
			<?php if ( $yt ) : ?><a href="<?php echo esc_url( $yt ); ?>" target="_blank" rel="noopener me" aria-label="YouTube"><?php echo bytebee_icon( 'youtube' ); // phpcs:ignore ?></a><?php endif; ?>
			<?php if ( $ig ) : ?><a href="<?php echo esc_url( $ig ); ?>" target="_blank" rel="noopener me"><?php echo bytebee_icon( 'instagram' ); // phpcs:ignore ?> <?php echo esc_html( bytebee_handle() ); ?></a><?php endif; ?>
		</span>
	</div>
</div>

<header class="site-header">
	<div class="wrap header-bar">
		<a class="logo" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home" aria-label="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>">
			<?php if ( has_custom_logo() ) : ?>
				<?php echo wp_get_attachment_image( get_theme_mod( 'custom_logo' ), 'medium', false, array( 'alt' => '' ) ); ?>
			<?php else : ?>
				<span>byte<span class="bee">bee</span><span class="tld">.tech</span></span>
			<?php endif; ?>
		</a>
		<nav id="primary-nav" class="primary-nav" aria-label="<?php esc_attr_e( 'Primary', 'bytebee' ); ?>">
			<?php
			wp_nav_menu( array(
				'theme_location' => 'primary',
				'container'      => false,
				'depth'          => 2,
				'fallback_cb'    => 'bytebee_nav_fallback',
			) );
			?>
		</nav>
		<div class="header-tools">
			<button class="icon-btn search-toggle" aria-expanded="false" aria-controls="search-panel" aria-label="<?php esc_attr_e( 'Search', 'bytebee' ); ?>"><?php echo bytebee_icon( 'search' ); // phpcs:ignore ?></button>
			<button class="icon-btn nav-toggle" aria-expanded="false" aria-controls="primary-nav" aria-label="<?php esc_attr_e( 'Menu', 'bytebee' ); ?>"><?php echo bytebee_icon( 'menu' ); // phpcs:ignore ?></button>
		</div>
	</div>
	<div id="search-panel" class="search-panel">
		<form class="wrap" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
			<label class="screen-reader-text" for="hs"><?php esc_html_e( 'Search ByteBee', 'bytebee' ); ?></label>
			<input id="hs" type="search" name="s" placeholder="<?php esc_attr_e( 'Search gadgets, reviews, news…', 'bytebee' ); ?>" value="<?php echo esc_attr( get_search_query() ); ?>">
			<button class="btn btn-bee" type="submit"><?php esc_html_e( 'Search', 'bytebee' ); ?></button>
		</form>
	</div>
	<?php if ( is_singular( 'post' ) ) : ?><div class="read-progress" aria-hidden="true"></div><?php endif; ?>
</header>
	<nav class="strip" aria-label="<?php esc_attr_e( 'Topics', 'bytebee' ); ?>">
		<?php
		foreach ( bytebee_top_categories() as $c ) {
			printf( '<a href="%s"%s>%s</a>', esc_url( get_category_link( $c ) ), is_category( $c->term_id ) ? ' aria-current="page"' : '', esc_html( $c->name ) );
		}
		foreach ( array( 'gadgets' => __( 'Gadget picks', 'bytebee' ), 'apps' => __( 'Our apps', 'bytebee' ) ) as $slug => $label ) {
			$p = get_page_by_path( $slug );
			if ( $p ) {
				printf( '<a href="%s"%s>%s</a>', esc_url( get_permalink( $p ) ), is_page( $p->ID ) ? ' aria-current="page"' : '', esc_html( $label ) );
			}
		}
		?>
	</nav>
<main id="content">
