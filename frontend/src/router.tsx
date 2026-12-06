import { createBrowserRouter } from "react-router";
import { AppLayout } from "./layout/AppLayout";
import { NotFoundPage } from "./layout/NotFoundPage";
import { RecipeDetailPage } from "./recipes/RecipeDetailPage";
import { SearchPage } from "./recipes/SearchPage";

// associates URL paths with react components to render
export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <SearchPage /> },
      { path: "recipes/:id", element: <RecipeDetailPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
