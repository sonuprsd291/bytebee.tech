</main>
<footer class="site-footer">
	<div class="wrap footer-top">
		<div class="footer-about">
			<a class="logo" href="<?php echo esc_url( home_url( '/' ) ); ?>"><span>byte<span class="bee">bee</span><span class="tld">.tech</span></span></a>
			<p><?php echo esc_html( bytebee_mod( 'bytebee_footer_about', '' ) ); ?></p>
			<?php $s = bytebee_social_links(); if ( $s ) { echo '<div class="socials">' . $s . '</div>'; } // phpcs:ignore ?>
		</div>
		<div>
			<h3><?php esc_html_e( 'Topics', 'bytebee' ); ?></h3>
			<ul>
				<?php
				foreach ( bytebee_top_categories() as $c ) {
					printf( '<li><a href="%s">%s</a></li>', esc_url( get_category_link( $c ) ), esc_html( $c->name ) );
				}
				?>
			</ul>
		</div>
		<div>
			<h3><?php esc_html_e( 'ByteBee', 'bytebee' ); ?></h3>
			<?php
			if ( has_nav_menu( 'footer' ) ) {
				wp_nav_menu( array( 'theme_location' => 'footer', 'container' => false, 'depth' => 1 ) );
			} else {
				echo '<ul>';
				foreach ( array( 'about' => __( 'About', 'bytebee' ), 'contact' => __( 'Contact', 'bytebee' ), 'gadgets' => __( 'Gadget picks', 'bytebee' ), 'privacy-policy' => '', 'terms-and-condition' => '' ) as $slug => $label ) {
					$p = get_page_by_path( $slug );
					if ( $p ) {
						printf( '<li><a href="%s">%s</a></li>', esc_url( get_permalink( $p ) ), esc_html( $label ? $label : get_the_title( $p ) ) );
					}
				}
				$app = bytebee_app();
				if ( $app ) {
					printf( '<li><a href="%s" target="_blank" rel="noopener">%s</a></li>', esc_url( $app['url'] ), esc_html( sprintf( __( 'Try our apps: %s', 'bytebee' ), $app['name'] ) ) );
				}
				echo '</ul>';
			}
			?>
		</div>
	</div>
	<div class="wrap footer-word" aria-hidden="true">byte<span>bee</span></div>
	<div class="wrap footer-bottom">
		<span>&copy; <?php echo esc_html( wp_date( 'Y' ) . ' ' . get_bloginfo( 'name' ) ); ?></span>
		<span><?php esc_html_e( 'Some links are affiliate links. We may earn a commission at no extra cost to you.', 'bytebee' ); ?></span>
	</div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
