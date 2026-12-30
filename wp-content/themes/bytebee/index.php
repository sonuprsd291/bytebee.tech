<?php get_header(); ?>
<header class="on-dark arch-head">
	<div class="wrap enter">
		<?php if ( is_search() ) : ?>
			<span class="kicker"><?php esc_html_e( 'Search', 'bytebee' ); ?></span>
			<h1><?php printf( esc_html__( '“%s”', 'bytebee' ), esc_html( get_search_query() ) ); ?></h1>
			<p><?php printf( esc_html( _n( '%d story found', '%d stories found', (int) $GLOBALS['wp_query']->found_posts, 'bytebee' ) ), (int) $GLOBALS['wp_query']->found_posts ); ?></p>
			<?php get_search_form(); ?>
		<?php elseif ( is_category() ) : $c = get_queried_object(); ?>
			<span class="kicker cat-<?php echo esc_attr( $c->slug ); ?>"><?php esc_html_e( 'Topic', 'bytebee' ); ?></span>
			<h1><?php single_cat_title(); ?></h1>
			<?php
			$desc = category_description() ? category_description() : ( function_exists( 'bytebee_topic_intro' ) ? bytebee_topic_intro( $c->slug ) : '' );
			echo $desc ? '<p>' . wp_kses_post( wp_strip_all_tags( $desc ) ) . '</p>' : '<p>' . esc_html( sprintf( __( 'The latest %s news, reviews and explainers from ByteBee.', 'bytebee' ), single_cat_title( '', false ) ) ) . '</p>';
			$kids = get_categories( array( 'parent' => $c->term_id, 'hide_empty' => false ) );
			if ( $kids ) {
				echo '<nav class="subs" aria-label="' . esc_attr__( 'Sub-topics', 'bytebee' ) . '">';
				foreach ( $kids as $k ) {
					printf( '<a href="%s">%s</a>', esc_url( get_category_link( $k ) ), esc_html( $k->name ) );
				}
				echo '</nav>';
			}
			?>
		<?php elseif ( is_archive() ) : ?>
			<span class="kicker"><?php esc_html_e( 'Archive', 'bytebee' ); ?></span>
			<h1><?php echo esc_html( wp_strip_all_tags( get_the_archive_title() ) ); ?></h1>
			<?php the_archive_description( '<p>', '</p>' ); ?>
		<?php else : ?>
			<span class="kicker"><?php esc_html_e( 'Latest', 'bytebee' ); ?></span>
			<h1><?php esc_html_e( 'All stories', 'bytebee' ); ?></h1>
		<?php endif; ?>
	</div>
</header>

<section class="section">
	<div class="wrap">
		<?php if ( have_posts() ) : ?>
			<?php
			if ( ! is_paged() && ! is_search() ) {
				the_post();
				get_template_part( 'template-parts/card', null, array( 'variant' => 'wide' ) );
				echo '<div style="height:clamp(32px,4vw,52px)"></div>';
			}
			?>
			<div class="grid grid-3">
				<?php
				while ( have_posts() ) {
					the_post();
					get_template_part( 'template-parts/card' );
				}
				?>
			</div>
			<?php the_posts_pagination( array( 'mid_size' => 1, 'prev_text' => '←', 'next_text' => '→', 'class' => 'pagination' ) ); ?>
		<?php else : ?>
			<div class="empty">
				<p><?php echo is_search() ? esc_html__( 'Nothing matched that search. Try a product name or brand.', 'bytebee' ) : esc_html__( 'No stories in this topic yet. They are on the way.', 'bytebee' ); ?></p>
				<p><a class="btn btn-bee" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Read the latest stories', 'bytebee' ); ?></a></p>
			</div>
		<?php endif; ?>
	</div>
</section>
<?php
get_footer();
