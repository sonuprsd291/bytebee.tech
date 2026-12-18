</main>
<footer class="site-footer">
	<div class="wrap footer-grid">
		<div class="footer-about">
			<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>"><span>byte<b>bee</b></span></a>
			<p><?php echo esc_html( bytebee_mod( 'bytebee_footer_about', '' ) ); ?></p>
			<?php bytebee_social_icons(); ?>
		</div>
		<div>
			<h3><?php esc_html_e( 'Sections', 'bytebee' ); ?></h3>
			<ul>
				<?php
				wp_list_categories( array(
					'title_li'   => '',
					'parent'     => 0,
					'hide_empty' => false,
					'exclude'    => (int) get_option( 'default_category' ),
				) );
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
				foreach ( array( 'gadgets', 'privacy-policy', 'terms-and-condition' ) as $slug ) {
					$p = get_page_by_path( $slug );
					if ( $p ) {
						printf( '<li><a href="%s">%s</a></li>', esc_url( get_permalink( $p ) ), esc_html( 'gadgets' === $slug ? __( 'Gadget picks', 'bytebee' ) : get_the_title( $p ) ) );
					}
				}
				echo '</ul>';
			}
			?>
		</div>
	</div>
	<div class="wrap footer-bottom">
		<span>&copy; <?php echo esc_html( gmdate( 'Y' ) . ' ' . get_bloginfo( 'name' ) ); ?></span>
		<span><?php esc_html_e( 'Some links are affiliate links. We may earn a small commission at no extra cost to you.', 'bytebee' ); ?></span>
	</div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
