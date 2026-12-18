<?php $sid = 's-' . wp_unique_id(); ?>
<form role="search" method="get" class="search-form" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="screen-reader-text" for="<?php echo esc_attr( $sid ); ?>"><?php esc_html_e( 'Search for:', 'bytebee' ); ?></label>
	<input id="<?php echo esc_attr( $sid ); ?>" type="search" name="s" placeholder="<?php esc_attr_e( 'Search ByteBee…', 'bytebee' ); ?>" value="<?php echo esc_attr( get_search_query() ); ?>">
	<button class="btn btn-bee" type="submit"><?php esc_html_e( 'Search', 'bytebee' ); ?></button>
</form>
