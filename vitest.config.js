import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        env: {
            DB_NAME: "mini_matrimony_test",
        },
    },
});
