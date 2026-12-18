<?php
get_header();
while ( have_posts() ) :
	the_post();
	?>
	<article <?php post_class( 'page-content' ); ?>>
		<header class="article-head wrap"><h1><?php the_title(); ?></h1></header>
		<div class="prose wrap"><?php the_content(); ?></div>
	</article>
	<?php
endwhile;
get_footer();
