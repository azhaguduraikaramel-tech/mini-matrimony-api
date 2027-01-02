import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        fileParallelism: false,
        env: {
            DB_NAME: "mini_matrimony_test",
        },
    },
});
