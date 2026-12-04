use laravel::head::Head;
use laravel::prelude::*;

use crate::http::handlers::welcome;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show).with_head(Head::new().description(
        "Desarrollador freelance en Luque, Paraguay. Diseño y construyo aplicaciones web, APIs y productos digitales a medida.",
    ));

    route.fallback(async || laravel::abort(404));
}
