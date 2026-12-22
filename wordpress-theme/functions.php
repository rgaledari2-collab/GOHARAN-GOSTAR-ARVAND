<?php
/**
 * هسته PHP قالب وردپرس، پل ووکامرس (WooCommerce Bridge) و فیلدهای گوهرشناسی ACF
 * ویژه مجموعه گوهران پارس اروند (GPA — Goharan Pars Arvand)
 *
 * @package GPA_TradeHouse
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * ۱. تنظیمات پایه پوسته و فعال‌سازی پشتیبانی رسمی از ووکامرس
 */
add_action( 'after_setup_theme', function () {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'woocommerce' );
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
} );

/**
 * ۲. ثبت Custom Post Types و Taxonomies (برای حالت بدون ووکامرس یا ترکیبی با ووکامرس)
 */
add_action( 'init', function () {
	register_taxonomy( 'tsi_category', array( 'tsi_product', 'product' ), array(
		'label'        => 'دسته‌بندی‌های تخصصی گوهران پارس (GPA)',
		'public'       => true,
		'hierarchical' => true,
		'show_in_rest' => true,
		'rest_base'    => 'tsi_category',
	) );

	register_post_type( 'tsi_product', array(
		'label'        => 'گوهرسنگ‌ها و کلکسیون‌ها (GPA)',
		'public'       => true,
		'has_archive'  => true,
		'show_in_rest' => true,
		'rest_base'    => 'tsi_product',
		'menu_icon'    => 'dashicons-superhero-alt',
		'supports'     => array( 'title', 'editor', 'excerpt', 'thumbnail', 'custom-fields' ),
		'taxonomies'   => array( 'tsi_category' ),
	) );

	register_post_type( 'tsi_brand', array(
		'label'        => 'برندها و مراجع آزمایشگاهی (GPA)',
		'public'       => true,
		'show_in_rest' => true,
		'rest_base'    => 'tsi_brand',
		'menu_icon'    => 'dashicons-awards',
		'supports'     => array( 'title', 'editor', 'thumbnail', 'custom-fields' ),
	) );

	register_post_type( 'gpa_inquiry', array(
		'label'        => 'استعلام‌های ثبت‌شده (GPA Inquiries)',
		'public'       => false,
		'show_ui'      => true,
		'show_in_rest' => false,
		'menu_icon'    => 'dashicons-clipboard',
		'supports'     => array( 'title', 'editor', 'custom-fields' ),
	) );
} );

/**
 * ۳. ثبت خودکار فیلدهای اختصاصی گوهرشناسی در افزونه ACF (Advanced Custom Fields)
 * این فیلدها هم روی محصولات ووکامرس (product) و هم روی پست‌تایپ اختصاصی (tsi_product) فعال می‌شوند.
 */
add_action( 'acf/init', function () {
	if ( ! function_exists( 'acf_add_local_field_group' ) ) {
		return;
	}

	acf_add_local_field_group( array(
		'key'                   => 'group_gpa_gemology_specs',
		'title'                 => 'مشخصات تخصصی گوهرشناسی و بازرگانی (GPA Gemology & B2B Specs)',
		'fields'                => array(
			array(
				'key'          => 'field_gpa_product_code',
				'label'        => 'کد شناسنامه / کاتالوگ (Product Code)',
				'name'         => 'gpa_product_code',
				'type'         => 'text',
				'instructions' => 'مثال: GPA-GEM-104 یا GPA-SAF-201',
				'default_value'=> 'GPA-GEM-101',
			),
			array(
				'key'          => 'field_gpa_carat_weight',
				'label'        => 'وزن قیراط / واحد وزنی (Carat / Weight)',
				'name'         => 'gpa_carat_weight',
				'type'         => 'text',
				'instructions' => 'مثال: 3.45 ct یا 500 گرم',
			),
			array(
				'key'          => 'field_gpa_cut_shape',
				'label'        => 'نوع تراش و شکل گوهر (Cut & Shape)',
				'name'         => 'gpa_cut_shape',
				'type'         => 'select',
				'choices'      => array(
					'emerald'   => 'تراش زمردی (Emerald Cut)',
					'brilliant' => 'تراش برلیان / گرد (Round Brilliant)',
					'oval'      => 'تراش بیضی (Oval Faceted)',
					'pear'      => 'تراش اشکی (Pear Drop)',
					'cushion'   => 'تراش کوسن (Cushion Cut)',
					'cabochon'  => 'تراش دامله / کابوشن (Cabochon)',
					'rough'     => 'راف طبیعی و بلور معدنی (Natural Rough)',
				),
				'default_value'=> 'emerald',
				'return_format'=> 'value',
			),
			array(
				'key'          => 'field_gpa_clarity_grade',
				'label'        => 'درجه پاکی و شفافیت (Clarity Grade)',
				'name'         => 'gpa_clarity_grade',
				'type'         => 'select',
				'choices'      => array(
					'Loupe-Clean' => 'پاک زیر ذره‌بین ۱۰ برابر (Loupe Clean)',
					'VVS1'        => 'VVS1 — شفافیت کلکسیونی ممتاز',
					'VVS2'        => 'VVS2 — شفافیت بسیار بالا',
					'VS1'         => 'VS1 — پاک با چشم غیرمسلح (Eye-Clean)',
					'AA+'         => 'گرید صادراتی سوپرنگین / ممتاز (AA+)',
				),
				'default_value'=> 'VVS1',
			),
			array(
				'key'          => 'field_gpa_color_tone',
				'label'        => 'طیف رنگ گوهر (Color Grade)',
				'name'         => 'gpa_color_tone',
				'type'         => 'text',
				'instructions' => 'مثال: Vivid Green (سبز زنده)، Royal Blue (آبی سلطنتی) یا Pigeon Blood',
			),
			array(
				'key'          => 'field_gpa_mine_origin',
				'label'        => 'منشأ معدن / منطقه استخراج (Mine Origin)',
				'name'         => 'gpa_mine_origin',
				'type'         => 'text',
				'instructions' => 'مثال: کرمان (ایران)، نیشابور، کلمبیا، بدخشان، قائنات',
			),
			array(
				'key'          => 'field_gpa_treatment_status',
				'label'        => 'وضعیت بهسازی (Treatment Status)',
				'name'         => 'gpa_treatment_status',
				'type'         => 'select',
				'choices'      => array(
					'unheated' => 'کاملاً طبیعی و بدون بهسازی (No Heat / Untreated)',
					'minor_oil'=> 'بهسازی جزئی استاندارد (Minor Cedarwood Oil)',
					'heated'   => 'حرارت‌دیده استاندارد (Standard Heat)',
					'organic'  => 'خالص و ارگانیک با گواهی آزمایشگاهی',
				),
				'default_value'=> 'unheated',
			),
			array(
				'key'          => 'field_gpa_lab_authority',
				'label'        => 'مرجع صادرکننده گواهی گوهرشناسی (Lab Authority)',
				'name'         => 'gpa_lab_authority',
				'type'         => 'select',
				'choices'      => array(
					'GIA'     => 'GIA — Gemological Institute of America',
					'IGI'     => 'IGI — International Gemological Institute',
					'GRS'     => 'GRS — GemResearch Swisslab',
					'SSEF'    => 'SSEF — Swiss Gemmological Institute',
					'IR-LAB'  => 'آزمایشگاه معتبر گوهرشناسی ایران (Iranian Gem Lab)',
					'ISO-LAB' => 'گواهی استاندارد و آنالیز بین‌المللی (ISO / COA)',
				),
				'default_value'=> 'GIA',
			),
			array(
				'key'          => 'field_gpa_report_number',
				'label'        => 'شماره گزارش آزمایشگاهی (Certificate Number)',
				'name'         => 'gpa_report_number',
				'type'         => 'text',
				'instructions' => 'مثال: GIA-648291042 یا IRG-1404-882',
			),
			array(
				'key'          => 'field_gpa_supply_channel',
				'label'        => 'مسیر اصلی تأمین (Primary Supply Channel)',
				'name'         => 'gpa_supply_channel',
				'type'         => 'select',
				'choices'      => array(
					'direct'           => 'عرضه مستقیم از خزانه گوهران پارس (Direct Vault Supply)',
					'partner_supplier' => 'تأمین از شبکه معادن و همکاران منتخب (Verified Partner)',
					'hybrid'           => 'تأمین ترکیبی مستقیم و سفارشی (Hybrid Supply)',
				),
				'default_value'=> 'direct',
			),
			array(
				'key'          => 'field_gpa_minimum_order',
				'label'        => 'حداقل مقدار سفارش (Minimum Order Quantity)',
				'name'         => 'gpa_minimum_order',
				'type'         => 'text',
				'default_value'=> '۱ قطعه / بسته شناسنامه‌دار',
			),
		),
		'location'              => array(
			array(
				array(
					'param'    => 'post_type',
					'operator' => '==',
					'value'    => 'product',
				),
			),
			array(
				array(
					'param'    => 'post_type',
					'operator' => '==',
					'value'    => 'tsi_product',
				),
			),
		),
		'show_in_rest'          => true,
	) );
} );

/**
 * ۴. پل ارتباطی ووکامرس (WooCommerce Catalog & ACF Bridge)
 * تبدیل خودکار محصولات و دسته‌های ووکامرس + فیلدهای ACF به ساختار استاندارد فرانت‌اند GPA
 */
function gpa_collect_woocommerce_catalog(): array {
	$products   = array();
	$offers     = array();
	$documents  = array();
	$categories = array();

	if ( ! class_exists( 'WooCommerce' ) || ! function_exists( 'wc_get_products' ) ) {
		return array(
			'woocommerce_active' => false,
			'categories'         => $categories,
			'products'           => $products,
			'supplyOffers'       => $offers,
			'documents'          => $documents,
		);
	}

	// استخراج دسته‌های ووکامرس (product_cat)
	$wc_terms = get_terms( array(
		'taxonomy'   => 'product_cat',
		'hide_empty' => false,
	) );

	if ( ! is_wp_error( $wc_terms ) && is_array( $wc_terms ) ) {
		$idx = 1;
		foreach ( $wc_terms as $term ) {
			if ( 'uncategorized' === $term->slug ) {
				continue;
			}
			$thumb_id  = get_term_meta( $term->term_id, 'thumbnail_id', true );
			$image_url = $thumb_id ? wp_get_attachment_image_url( $thumb_id, 'large' ) : '';
			$categories[] = array(
				'id'                => 'cat-' . $term->slug,
				'name'              => $term->name,
				'latinLabel'        => strtoupper( str_replace( '-', ' ', $term->slug ) ),
				'slug'              => $term->slug,
				'parentId'          => $term->parent ? 'cat-' . get_term_field( 'slug', $term->parent, 'product_cat' ) : null,
				'shortDescription'  => $term->description ? wp_strip_all_tags( $term->description ) : $term->name,
				'description'       => $term->description ? wp_strip_all_tags( $term->description ) : $term->name,
				'image'             => $image_url ? $image_url : '',
				'sortOrder'         => $idx++,
				'isFeatured'        => true,
				'bentoSpan'         => 1 === $idx ? 'large' : 'standard',
				'selectionCriteria' => array( 'اصالت‌سنجی آزمایشگاهی', 'تضمین کیفیت صادراتی' ),
				'attributeIds'      => array( 'attr-grade-std', 'attr-origin' ),
			);
		}
	}

	// استخراج محصولات ووکامرس + فیلدهای گوهرشناسی ACF
	$wc_products = wc_get_products( array(
		'status' => 'publish',
		'limit'  => 120,
	) );

	foreach ( $wc_products as $index => $wc_prod ) {
		$pid          = $wc_prod->get_id();
		$sku          = $wc_prod->get_sku();
		$acf_code     = function_exists( 'get_field' ) ? get_field( 'gpa_product_code', $pid ) : get_post_meta( $pid, 'gpa_product_code', true );
		$carat        = function_exists( 'get_field' ) ? get_field( 'gpa_carat_weight', $pid ) : get_post_meta( $pid, 'gpa_carat_weight', true );
		$cut          = function_exists( 'get_field' ) ? get_field( 'gpa_cut_shape', $pid ) : get_post_meta( $pid, 'gpa_cut_shape', true );
		$clarity      = function_exists( 'get_field' ) ? get_field( 'gpa_clarity_grade', $pid ) : get_post_meta( $pid, 'gpa_clarity_grade', true );
		$color_tone   = function_exists( 'get_field' ) ? get_field( 'gpa_color_tone', $pid ) : get_post_meta( $pid, 'gpa_color_tone', true );
		$origin       = function_exists( 'get_field' ) ? get_field( 'gpa_mine_origin', $pid ) : get_post_meta( $pid, 'gpa_mine_origin', true );
		$treatment    = function_exists( 'get_field' ) ? get_field( 'gpa_treatment_status', $pid ) : get_post_meta( $pid, 'gpa_treatment_status', true );
		$lab          = function_exists( 'get_field' ) ? get_field( 'gpa_lab_authority', $pid ) : get_post_meta( $pid, 'gpa_lab_authority', true );
		$report_no    = function_exists( 'get_field' ) ? get_field( 'gpa_report_number', $pid ) : get_post_meta( $pid, 'gpa_report_number', true );
		$channel      = function_exists( 'get_field' ) ? get_field( 'gpa_supply_channel', $pid ) : get_post_meta( $pid, 'gpa_supply_channel', true );
		$moq          = function_exists( 'get_field' ) ? get_field( 'gpa_minimum_order', $pid ) : get_post_meta( $pid, 'gpa_minimum_order', true );

		$image_id     = $wc_prod->get_image_id();
		$image_url    = $image_id ? wp_get_attachment_image_url( $image_id, 'large' ) : '';
		$cat_ids      = $wc_prod->get_category_ids();
		$primary_cat  = 'cat-gems-jewelry';
		if ( ! empty( $cat_ids ) ) {
			$first_term = get_term( $cat_ids[0], 'product_cat' );
			if ( $first_term && ! is_wp_error( $first_term ) ) {
				$primary_cat = 'cat-' . $first_term->slug;
			}
		}

		$prod_id_str = 'wc-prod-' . $pid;
		$products[]  = array(
			'id'                   => $prod_id_str,
			'name'                 => $wc_prod->get_name(),
			'slug'                 => $wc_prod->get_slug(),
			'productCode'          => $sku ? $sku : ( $acf_code ? $acf_code : 'GPA-WC-' . $pid ),
			'primaryCategoryId'    => $primary_cat,
			'secondaryCategoryIds' => array(),
			'brandId'              => 'brand-gpa-luxury',
			'industryIds'          => array( 'ind-jewelry-luxury' ),
			'shortDescription'     => wp_strip_all_tags( $wc_prod->get_short_description() ? $wc_prod->get_short_description() : $wc_prod->get_name() ),
			'description'          => wp_strip_all_tags( $wc_prod->get_description() ? $wc_prod->get_description() : $wc_prod->get_short_description() ),
			'keyFeatures'          => array_filter( array(
				$carat ? 'وزن / قیراط: ' . $carat : null,
				$cut ? 'تراش: ' . $cut : null,
				$clarity ? 'درجه پاکی: ' . $clarity : null,
				$lab ? 'گواهی آزمایشگاهی: ' . $lab . ( $report_no ? ' (' . $report_no . ')' : '' ) : 'دارای شناسنامه اصالت گوهران پارس اروند',
			) ),
			'applications'         => array( 'کلکسیون جواهرات فاخر', 'سرمایه‌گذاری و صادرات گوهرسنگ' ),
			'originInfo'           => $origin ? $origin : 'ایران / معادن منتخب بین‌المللی',
			'packagingSummary'     => 'جعبه امنیتی پلمب‌شده به همراه شناسنامه آزمایشگاهی',
			'status'               => 'published',
			'isFeatured'           => $wc_prod->is_featured() || $index < 8,
			'updatedAt'            => get_the_modified_date( 'Y/m/d', $pid ),
			'media'                => array(
				array(
					'id'        => 'media-wc-' . $pid,
					'url'       => $image_url ? $image_url : '',
					'altText'   => $wc_prod->get_name(),
					'caption'   => $wc_prod->get_name(),
					'usageType' => 'packshot',
				),
			),
			'attributes'           => array_filter( array(
				'attr-grade-std' => $clarity ? $clarity : 'VVS / Certified',
				'attr-origin'    => $origin ? $origin : 'کرمان / نیشابور / بین‌المللی',
				'attr-carat'     => $carat ? $carat : '',
				'attr-cut'       => $cut ? $cut : '',
				'attr-color'     => $color_tone ? $color_tone : '',
				'attr-treatment' => $treatment ? $treatment : '',
				'attr-lab'       => $lab ? $lab : 'GIA / IR-LAB',
				'attr-report-no' => $report_no ? $report_no : '',
				'attr-wc-price'  => $wc_prod->get_price() ? wc_strip_all_tags( wc_price( $wc_prod->get_price() ) ) : '',
			) ),
			'synonyms'             => array( $wc_prod->get_name(), $wc_prod->get_slug() ),
		);

		$offers[] = array(
			'id'                 => 'offer-wc-' . $pid,
			'productId'          => $prod_id_str,
			'supplyChannel'      => in_array( $channel, array( 'direct', 'partner_supplier', 'hybrid' ), true ) ? $channel : 'direct',
			'availabilityStatus' => $wc_prod->is_in_stock() ? 'in_stock' : 'on_order',
			'minimumQuantity'    => $moq ? $moq : '۱',
			'quantityUnit'       => $carat ? 'قیراط / قطعه' : 'عدد / بسته',
			'leadTime'           => $wc_prod->is_in_stock() ? 'تحویل فوری از خزانه' : 'تأمین سفارشی ۷ تا ۱۴ روز',
			'deliveryTerms'      => 'تحویل بیمه‌شده درب خزانه یا ارسال هوایی CIP',
			'originCountry'      => $origin ? $origin : 'ایران',
			'commercialNotes'    => $wc_prod->get_price() ? 'قیمت پایه ووکامرس: ' . wc_strip_all_tags( wc_price( $wc_prod->get_price() ) ) : 'استعلام قیمت روز',
			'lastVerifiedAt'     => get_the_modified_date( 'Y/m/d', $pid ),
			'isPrimary'          => true,
		);

		if ( $lab || $report_no ) {
			$documents[] = array(
				'id'            => 'doc-wc-' . $pid,
				'productId'     => $prod_id_str,
				'title'         => 'گواهی اصالت گوهرشناسی ' . ( $lab ? $lab : 'GPA' ) . ( $report_no ? ' #' . $report_no : '' ),
				'docType'       => 'COA',
				'version'       => '2026',
				'language'      => 'FA / EN',
				'fileSize'      => '1.2 MB',
				'isPublic'      => true,
				'issuedBy'      => $lab ? $lab : 'Goharan Pars Gemological Lab',
				'summary'       => 'گزارش رسمی اصالت، وزن قیراط، نوع تراش و منشأ زمین‌شناسی گوهرسنگ.',
			);
		}
	}

	return array(
		'woocommerce_active' => true,
		'categories'         => $categories,
		'products'           => $products,
		'supplyOffers'       => $offers,
		'documents'          => $documents,
	);
}

/**
 * ۵. توابع کمکی امنیتی REST API وردپرس
 */
function gpa_sanitize_email_header_name( string $raw_name ): string {
	$clean = sanitize_text_field( $raw_name );
	$clean = preg_replace( '/[\r\n\t\x00-\x1F\x7F<>",;]+/', ' ', $clean );
	return trim( mb_substr( (string) $clean, 0, 100 ) );
}

function gpa_sanitize_recursive( $value, int $depth = 0 ) {
	if ( $depth > 4 ) {
		return null;
	}
	if ( is_string( $value ) ) {
		return mb_substr( sanitize_textarea_field( $value ), 0, 2000 );
	}
	if ( is_int( $value ) || is_float( $value ) || is_bool( $value ) || is_null( $value ) ) {
		return $value;
	}
	if ( is_array( $value ) ) {
		$out   = array();
		$count = 0;
		foreach ( $value as $k => $v ) {
			if ( ++$count > 50 ) {
				break;
			}
			$safe_key         = is_int( $k ) ? $k : sanitize_key( (string) $k );
			$out[ $safe_key ] = gpa_sanitize_recursive( $v, $depth + 1 );
		}
		return $out;
	}
	return null;
}

function gpa_is_same_origin_rest_request( WP_REST_Request $request ): bool {
	$nonce = $request->get_header( 'X-WP-Nonce' );
	if ( is_string( $nonce ) && '' !== $nonce ) {
		if ( ! wp_verify_nonce( $nonce, 'wp_rest' ) ) {
			return false;
		}
	}

	$origin = $request->get_header( 'Origin' );
	if ( is_string( $origin ) && '' !== $origin ) {
		$origin_host = wp_parse_url( $origin, PHP_URL_HOST );
		$site_host   = wp_parse_url( home_url(), PHP_URL_HOST );
		if ( ! $origin_host || ! $site_host || strtolower( $origin_host ) !== strtolower( $site_host ) ) {
			return false;
		}
	}

	return true;
}

function gpa_check_submission_rate_limit( string $bucket, int $max_requests = 8, int $window_seconds = 300 ): bool {
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : 'unknown';
	$key = 'gpa_rl_' . md5( $bucket . '|' . $ip );
	$hit = (int) get_transient( $key );
	if ( $hit >= $max_requests ) {
		return false;
	}
	set_transient( $key, $hit + 1, $window_seconds );
	return true;
}

/**
 * ۶. ثبت اندپوینت‌های REST API وردپرس (/wp-json/tsi/v1/bootstrap و /wp-json/tsi/v1/inquiries و /wp-json/tsi/v1/wc-cart)
 */
add_action( 'rest_api_init', function () {
	register_rest_route( 'tsi/v1', '/bootstrap', array(
		'methods'             => 'GET',
		'permission_callback' => '__return_true',
		'callback'            => function () {
			$wc_bundle = gpa_collect_woocommerce_catalog();
			return new WP_REST_Response( $wc_bundle, 200 );
		},
	) );

	register_rest_route( 'tsi/v1', '/inquiries', array(
		'methods'             => 'POST',
		'permission_callback' => 'gpa_is_same_origin_rest_request',
		'callback'            => function ( WP_REST_Request $request ) {
			if ( ! gpa_check_submission_rate_limit( 'inquiries', 8, 300 ) ) {
				return new WP_REST_Response( array( 'ok' => false, 'message' => 'Too many requests' ), 429 );
			}

			$raw_body = (string) $request->get_body();
			if ( strlen( $raw_body ) > 16384 ) {
				return new WP_REST_Response( array( 'ok' => false, 'message' => 'Payload too large' ), 413 );
			}

			$params = $request->get_json_params();
			if ( empty( $params ) || ! is_array( $params ) ) {
				return new WP_REST_Response( array( 'ok' => false, 'message' => 'Invalid payload' ), 400 );
			}

			$company   = mb_substr( sanitize_text_field( (string) ( $params['companyName'] ?? '' ) ), 0, 150 );
			$contact   = mb_substr( sanitize_text_field( (string) ( $params['contactName'] ?? '' ) ), 0, 120 );
			$phone     = mb_substr( sanitize_text_field( (string) ( $params['phone'] ?? '' ) ), 0, 40 );
			$code_seed = sanitize_text_field( (string) ( $params['inquiryCode'] ?? '' ) );
			$code      = '' !== $code_seed ? mb_substr( preg_replace( '/[^A-Za-z0-9_-]/', '', $code_seed ), 0, 40 ) : ( 'GPA-WP-' . wp_rand( 1000, 9999 ) );
			$sanitized = gpa_sanitize_recursive( $params );

			$post_id = wp_insert_post( array(
				'post_type'   => 'gpa_inquiry',
				'post_title'  => sprintf( '%s — %s (%s)', $code, $contact, $company ),
				'post_status' => 'private',
				'post_content'=> wp_json_encode( $sanitized, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT ),
			) );

			if ( is_wp_error( $post_id ) ) {
				return new WP_REST_Response( array( 'ok' => false ), 500 );
			}

			update_post_meta( $post_id, 'gpa_inquiry_code', $code );
			update_post_meta( $post_id, 'gpa_contact_phone', $phone );
			update_post_meta( $post_id, 'gpa_inquiry_payload', $sanitized );

			return new WP_REST_Response( array(
				'ok'          => true,
				'id'          => $post_id,
				'inquiryCode' => $code,
			), 201 );
		},
	) );

	register_rest_route( 'tsi/v1', '/wc-cart', array(
		'methods'             => 'POST',
		'permission_callback' => 'gpa_is_same_origin_rest_request',
		'callback'            => function ( WP_REST_Request $request ) {
			$params     = $request->get_json_params();
			$product_id = absint( $params['productId'] ?? 0 );
			$quantity   = min( 99, max( 1, absint( $params['quantity'] ?? 1 ) ) );

			if ( function_exists( 'WC' ) && function_exists( 'wc_get_product' ) && WC()->cart && $product_id > 0 ) {
				$wc_product = wc_get_product( $product_id );
				if ( ! $wc_product || 'publish' !== $wc_product->get_status() || ! $wc_product->is_purchasable() ) {
					return new WP_REST_Response( array( 'ok' => false, 'message' => 'Product unavailable' ), 404 );
				}
				WC()->cart->add_to_cart( $product_id, $quantity );
				return new WP_REST_Response( array(
					'ok'       => true,
					'cartUrl'  => esc_url_raw( wc_get_cart_url() ),
					'checkout' => esc_url_raw( wc_get_checkout_url() ),
				), 200 );
			}

			return new WP_REST_Response( array( 'ok' => false, 'message' => 'WooCommerce cart unavailable' ), 400 );
		},
	) );

	register_rest_route( 'tsi/v1', '/contact', array(
		'methods'             => 'POST',
		'permission_callback' => 'gpa_is_same_origin_rest_request',
		'callback'            => function ( WP_REST_Request $request ) {
			if ( ! gpa_check_submission_rate_limit( 'contact', 6, 300 ) ) {
				return new WP_REST_Response( array( 'ok' => false, 'message' => 'Too many requests' ), 429 );
			}

			$raw_body = (string) $request->get_body();
			if ( strlen( $raw_body ) > 8192 ) {
				return new WP_REST_Response( array( 'ok' => false, 'message' => 'Payload too large' ), 413 );
			}

			$params = $request->get_json_params();
			if ( empty( $params ) || ! is_array( $params ) ) {
				return new WP_REST_Response( array( 'ok' => false, 'message' => 'Invalid payload' ), 400 );
			}

			$name           = gpa_sanitize_email_header_name( (string) ( $params['name'] ?? '' ) );
			$raw_email      = trim( str_replace( array( "\r", "\n" ), '', (string) ( $params['email'] ?? '' ) ) );
			$email          = sanitize_email( $raw_email );
			$message        = mb_substr( sanitize_textarea_field( (string) ( $params['message'] ?? '' ) ), 0, 4000 );
			$accepted_terms = ! empty( $params['acceptedTerms'] );

			if ( empty( $name ) || ! is_email( $email ) || mb_strlen( $message ) < 6 || ! $accepted_terms ) {
				return new WP_REST_Response( array( 'ok' => false, 'message' => 'Missing or invalid required fields' ), 422 );
			}

			$ref_id = 'GPA-MSG-' . wp_rand( 100000, 999999 );

			$post_id = wp_insert_post( array(
				'post_type'    => 'gpa_inquiry',
				'post_title'   => sprintf( '[Contact] %s — %s (%s)', $ref_id, $name, $email ),
				'post_status'  => 'private',
				'post_content' => $message,
			) );

			if ( ! is_wp_error( $post_id ) ) {
				update_post_meta( $post_id, 'gpa_contact_reference', $ref_id );
				update_post_meta( $post_id, 'gpa_contact_name', $name );
				update_post_meta( $post_id, 'gpa_contact_email', $email );
			}

			// ارسال ایمیل صرفاً به آدرس ثبت‌شده در تنظیمات سرور (بدون تکیه بر ایمیل ارسالی کلاینت)
			$target_email = get_option( 'gpa_info_email' );
			if ( ! is_email( $target_email ) ) {
				$target_email = get_option( 'admin_email' );
			}

			$subject = sprintf( '[Goharan Pars Contact] %s — %s', $ref_id, $name );
			$body    = sprintf(
				"Reference: %s\nName: %s\nEmail: %s\n\nMessage:\n%s\n",
				$ref_id,
				$name,
				$email,
				$message
			);
			$headers = array(
				'Content-Type: text/plain; charset=UTF-8',
				sprintf( 'Reply-To: %s <%s>', $name, $email ),
			);

			$mail_sent = wp_mail( $target_email, $subject, $body, $headers );

			return new WP_REST_Response( array(
				'ok'          => true,
				'referenceId' => $ref_id,
				'mailSent'    => (bool) $mail_sent,
			), 201 );
		},
	) );
} );

/**
 * ۷. بارگذاری خودکار فایل‌های باندل‌شده Vite (dist/assets) و تزریق امن متغیرهای سراسری وردپرس
 */
add_action( 'wp_enqueue_scripts', function () {
	$theme_dir = get_template_directory();
	$theme_uri = get_template_directory_uri();

	$css_files = glob( $theme_dir . '/dist/assets/*.css' );
	if ( ! empty( $css_files ) ) {
		$css_rel = '/dist/assets/' . basename( $css_files[0] );
		wp_enqueue_style( 'gpa-app-style', $theme_uri . $css_rel, array(), filemtime( $css_files[0] ) );
	}

	$js_files = glob( $theme_dir . '/dist/assets/*.js' );
	if ( ! empty( $js_files ) ) {
		$js_rel = '/dist/assets/' . basename( $js_files[0] );
		wp_enqueue_script( 'gpa-app-bundle', $theme_uri . $js_rel, array(), filemtime( $js_files[0] ), true );

		$wc_initial    = gpa_collect_woocommerce_catalog();
		$json_flags    = JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT;
		$inline_script = sprintf(
			'window.__WP_THEME_URI__ = %s; window.__WP_API_ROOT__ = %s; window.__WP_NONCE__ = %s; window.__WP_INITIAL_DATA__ = %s;',
			wp_json_encode( $theme_uri, $json_flags ),
			wp_json_encode( esc_url_raw( rest_url() ), $json_flags ),
			wp_json_encode( wp_create_nonce( 'wp_rest' ), $json_flags ),
			wp_json_encode( $wc_initial, $json_flags )
		);

		wp_add_inline_script( 'gpa-app-bundle', $inline_script, 'before' );
	}
} );

/**
 * افزودن type="module" به اسکریپت باندل Vite
 */
add_filter( 'script_loader_tag', function ( $tag, $handle, $src ) {
	if ( 'gpa-app-bundle' === $handle ) {
		return '<script type="module" src="' . esc_url( $src ) . '"></script>';
	}
	return $tag;
}, 10, 3 );
