const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const {createRequire}=require('node:module');const expoRequire=createRequire(require.resolve('@expo/cli/package.json'));
test('Expo extracts a streamed npm template with the corrected tar, checksum and path transforms',async()=>{
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'erp-expo-tar-'));
  try{
    await fs.mkdir(path.join(root,'package/android/HelloWorld'),{recursive:true});
    await fs.writeFile(path.join(root,'package/gitignore'),'node_modules\n');
    await fs.writeFile(path.join(root,'package/android/HelloWorld/app.txt'),'local fixture');
    await fs.writeFile(path.join(root,'package/skip.txt'),'must not extract');
    const tar=expoRequire('tar');assert.equal(expoRequire('tar/package.json').version,'8.0.2');
    const archive=path.join(root,'template.tgz');await tar.create({cwd:root,file:archive,gzip:true},['package']);
    const expected=crypto.createHash('md5').update(await fs.readFile(archive)).digest('hex');
    const {extractLocalNpmTarballAsync}=expoRequire('./build/src/utils/npm.js');const output=path.join(root,'out');
    const checksum=await extractLocalNpmTarballAsync(archive,{cwd:output,name:'ExampleApp',filter:p=>!p.endsWith('skip.txt')});
    assert.equal(checksum,expected);assert.equal(await fs.readFile(path.join(output,'.gitignore'),'utf8'),'node_modules\n');
    assert.equal(await fs.readFile(path.join(output,'android/exampleapp/app.txt'),'utf8'),'local fixture');
    await assert.rejects(fs.stat(path.join(output,'skip.txt')),e=>e.code==='ENOENT');
  }finally{if(!path.resolve(root).startsWith(path.resolve(os.tmpdir())+path.sep)||!path.basename(root).startsWith('erp-expo-tar-'))throw new Error('Unexpected temporary path');await fs.rm(root,{recursive:true,force:true});}
});
