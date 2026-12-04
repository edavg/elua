use laravel::testing::prelude::*;

#[laravel::test]
async fn the_contact_page_renders(app: Application) {
    app.get("/contacto").await.assert_inertia().component("Contact");
}

#[laravel::test]
async fn the_contact_page_has_its_own_title(app: Application) {
    app.get("/contacto").await.assert_head().title("Contacto · Elua");
}
