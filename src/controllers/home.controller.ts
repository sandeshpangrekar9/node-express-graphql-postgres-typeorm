import type { RequestHandler } from "express";

export const home: RequestHandler = (_req, res) => {
    res.render('pages/home', {
        title: 'Home',
        message: 'Welcome to the Node + Express + Graphql + Postgres + Typeorm application!',
    });
}