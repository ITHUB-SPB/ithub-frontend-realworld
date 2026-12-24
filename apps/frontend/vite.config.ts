import {defineConfig} from "vite";
import {tanstackRouter} from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
export default defineConfig({resolve:{tsconfigPaths:true},plugins:[tanstackRouter({target:"react",autoCodeSplitting:true}),react()]});
