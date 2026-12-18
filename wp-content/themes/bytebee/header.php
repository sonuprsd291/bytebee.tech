<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#f5b700">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link screen-reader-text" href="#content"><?php esc_html_e( 'Skip to content', 'bytebee' ); ?></a>
<header class="site-header">
	<div class="wrap header-bar">
		<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home">
			<?php
			if ( has_custom_logo() ) {
				echo wp_get_attachment_image( get_theme_mod( 'custom_logo' ), 'thumbnail', false, array( 'alt' => '' ) );
			}
			?>
			<span>byte<b>bee</b></span>
		</a>
		<button class="nav-toggle" aria-expanded="false" aria-controls="primary-nav"><?php esc_html_e( 'Menu', 'bytebee' ); ?></button>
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
		<form class="header-search" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
			<label class="screen-reader-text" for="hs"><?php esc_html_e( 'Search', 'bytebee' ); ?></label>
			<input id="hs" type="search" name="s" placeholder="<?php esc_attr_e( 'Search…', 'bytebee' ); ?>" value="<?php echo esc_attr( get_search_query() ); ?>">
		</form>
	</div>
</header>
<main id="content">
