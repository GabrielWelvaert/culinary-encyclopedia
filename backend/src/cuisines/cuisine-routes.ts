import { getPool } from "../shared/database";
import { json, type Routes } from "../shared/http";
import { createCuisineRepository } from "./cuisine-repository";
import { createCuisineService } from "./cuisine-service";

const service = () => createCuisineService(createCuisineRepository(getPool()));

/** HTTP <-> service translation for cuisines. */
export const cuisineRoutes: Routes = {
  "GET /cuisines": async () => json(200, await service().listCuisines()),
};
