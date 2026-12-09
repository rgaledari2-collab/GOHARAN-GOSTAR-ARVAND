<?php
/**
 * قالب اصلی وردپرس گوهران پارس اروند (GPA — Goharan Pars Arvand)
 * این فایل کانتینر اصلی اپلیکیشن و داده‌های سئو و اسکیما را رندر می‌کند.
 *
 * @package GPA_TradeHouse
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?><!DOCTYPE html>
<html <?php language_attributes(); ?> dir="<?php echo is_rtl() ? 'rtl' : 'ltr'; ?>">
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
	<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Playfair+Display:wght@700;800;900&family=Vazirmatn:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
	<?php wp_head(); ?>
</head>
<body <?php body_class( 'bg-[#F3F0EA] text-[#0E1724] antialiased selection:bg-[#CFA368] selection:text-[#08111C]' ); ?>>
	<?php wp_body_open(); ?>

	<div id="root">
		<noscript>
			<div style="padding: 2rem; text-align: center; background: #08111C; color: #DDB47B; font-family: sans-serif;">
				<h1><?php bloginfo( 'name' ); ?> — GOHARAN PARS ARVAND (GPA)</h1>
				<p><?php bloginfo( 'description' ); ?></p>
			</div>
		</noscript>
	</div>

	<?php wp_footer(); ?>
</body>
</html>
