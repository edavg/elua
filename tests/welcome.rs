use laravel::testing::prelude::*;

#[laravel::test]
async fn the_welcome_page_renders(app: Application) {
    app.get("/").await.assert_ok();
}

#[laravel::test]
async fn pages_link_the_elua_icons(app: Application) {
    app.get("/")
        .await
        .assert_head()
        .link("icon", "/favicon.ico")
        .link("icon", "/favicon.svg")
        .link("apple-touch-icon", "/apple-touch-icon.png");
}
