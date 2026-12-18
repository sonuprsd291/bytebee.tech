<form role="search" method="get" class="search-form" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="screen-reader-text" for="s-<?php echo esc_attr( wp_unique_id() ); ?>"><?php esc_html_e( 'Search for:', 'bytebee' ); ?></label>
	<input type="search" name="s" placeholder="<?php esc_attr_e( 'Search ByteBee…', 'bytebee' ); ?>" value="<?php echo esc_attr( get_search_query() ); ?>">
	<button type="submit"><?php esc_html_e( 'Search', 'bytebee' ); ?></button>
</form>
