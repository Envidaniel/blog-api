import { defineConfig } from "prisma/config";



export default defineConfig({
    test : {
        environemnt : 'node', // pour le backend
        globals : true,
        coverage : {
            provider : 'v8',
            reporter : ['text','json','html']
        }
    }
});