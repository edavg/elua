use laravel::head::Head;
use laravel::prelude::*;

use crate::http::handlers::{contact, projects, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show).with_head(Head::new().description(
        "Desarrollador freelance en Luque, Paraguay. Diseño y construyo aplicaciones web, APIs y productos digitales a medida.",
    ));

    route
        .get("/trabajos", projects::index)
        .with_head(Head::new().title("Trabajos").description(
            "Proyectos que diseñé y desarrollé: sitios, plataformas y productos digitales que hoy usa gente de verdad.",
        ));

    route.get("/contacto", contact::show).with_head(
        Head::new()
            .title("Contacto")
            .description("Contame tu idea: escribime por WhatsApp o llamame y charlemos tu proyecto, sin compromiso."),
    );

    route.fallback(async || laravel::abort(404));
}
