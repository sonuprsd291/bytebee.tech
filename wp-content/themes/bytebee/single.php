<?php
get_header();
while ( have_posts() ) :
	the_post();
	$cat = bytebee_primary_category();
	?>
	<article <?php post_class(); ?>>
		<header class="article-head wrap">
			<?php if ( $cat ) : ?>
				<a class="chip" href="<?php echo esc_url( get_category_link( $cat ) ); ?>"><?php echo esc_html( $cat->name ); ?></a>
			<?php endif; ?>
			<h1><?php the_title(); ?></h1>
			<?php if ( has_excerpt() ) : ?>
				<p class="dek"><?php echo esc_html( get_the_excerpt() ); ?></p>
			<?php endif; ?>
			<div class="meta">
				<span><?php echo esc_html( get_the_author() ); ?></span><span aria-hidden="true">·</span>
				<time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time><span aria-hidden="true">·</span>
				<span><?php echo esc_html( sprintf( __( '%d min read', 'bytebee' ), bytebee_reading_time() ) ); ?></span>
			</div>
		</header>

		<?php if ( has_post_thumbnail() ) : ?>
			<figure class="article-hero wrap">
				<?php the_post_thumbnail( 'large', array( 'loading' => 'eager', 'fetchpriority' => 'high' ) ); ?>
				<?php if ( get_the_post_thumbnail_caption() ) : ?><figcaption><?php the_post_thumbnail_caption(); ?></figcaption><?php endif; ?>
			</figure>
		<?php endif; ?>

		<div class="prose wrap">
			<?php
			the_content();
			wp_link_pages();
			?>
		</div>

		<footer class="article-foot wrap">
			<div class="tags"><?php the_tags( '', ' ' ); ?></div>
			<div class="share">
				<?php
				$u = rawurlencode( get_permalink() );
				$t = rawurlencode( wp_strip_all_tags( get_the_title() ) );
				?>
				<a href="https://wa.me/?text=<?php echo $t . '%20' . $u; // phpcs:ignore ?>" target="_blank" rel="noopener">WhatsApp</a>
				<a href="https://twitter.com/intent/tweet?url=<?php echo $u; ?>&text=<?php echo $t; // phpcs:ignore ?>" target="_blank" rel="noopener">X</a>
				<a href="https://www.facebook.com/sharer/sharer.php?u=<?php echo $u; // phpcs:ignore ?>" target="_blank" rel="noopener">Facebook</a>
				<a href="https://www.linkedin.com/sharing/share-offsite/?url=<?php echo $u; // phpcs:ignore ?>" target="_blank" rel="noopener">LinkedIn</a>
			</div>
		</footer>

		<?php
		if ( comments_open() || get_comments_number() ) {
			comments_template();
		}
		?>
	</article>

	<?php
	$related = new WP_Query( array(
		'posts_per_page'      => 3,
		'post__not_in'        => array( get_the_ID() ),
		'category__in'        => wp_get_post_categories( get_the_ID() ),
		'no_found_rows'       => true,
		'ignore_sticky_posts' => true,
	) );
	if ( ! $related->have_posts() ) {
		$related = new WP_Query( array( 'posts_per_page' => 3, 'post__not_in' => array( get_the_ID() ), 'no_found_rows' => true, 'ignore_sticky_posts' => true ) );
	}
	if ( $related->have_posts() ) :
		?>
		<section class="section wrap" style="margin-top:48px;border-top:1px solid var(--line)">
			<div class="section-head"><h2><?php esc_html_e( 'Read next', 'bytebee' ); ?></h2></div>
			<div class="grid">
				<?php
				while ( $related->have_posts() ) {
					$related->the_post();
					get_template_part( 'template-parts/card' );
				}
				wp_reset_postdata();
				?>
			</div>
		</section>
		<?php
	endif;
endwhile;
get_footer();
