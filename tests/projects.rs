use laravel::testing::prelude::*;

#[laravel::test]
async fn the_projects_page_renders(app: Application) {
    app.get("/trabajos").await.assert_inertia().component("Projects");
}

#[laravel::test]
async fn the_projects_page_has_its_own_title(app: Application) {
    app.get("/trabajos").await.assert_head().title("Trabajos · Elua");
}
