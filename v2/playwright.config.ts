import {defineConfig} from '@playwright/test';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const port=4189;
const db=join(mkdtempSync(join(tmpdir(),'fcai-e2e-')),'test.sqlite');
const executablePath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
export default defineConfig({testDir:'tests',testMatch:'*.spec.ts',workers:1,timeout:30000,reporter:'list',use:{baseURL:'http://127.0.0.1:'+port,launchOptions:executablePath?{executablePath,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process','--no-proxy-server']}:{}},webServer:{command:'node server/index.mjs',port,timeout:20000,reuseExistingServer:false,env:{PORT:String(port),HOST:'127.0.0.1',DB_PATH:db,NODE_ENV:'development',COOKIE_SECURE:'0'}}});
