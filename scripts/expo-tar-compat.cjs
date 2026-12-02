// Expo 53 feeds a Node stream to tar 7. tar 8 accepts that stream as input
// instead. Preserve checksumming and entry/path transformations in Expo's API.
const fs=require('node:fs'),path=require('node:path');
const target=path.join(path.dirname(require.resolve('@expo/cli/package.json')),'build/src/utils/npm.js');
const marker='/* proyecto-chatbot tar 8 input compatibility */';
let source=fs.readFileSync(target,'utf8');
if(!source.includes(marker)){
  const old=`await pipeline(stream, transformStream, (0, _tar().extract)({
        cwd,
        filter,
        onentry: (0, _createFileTransform.createEntryResolver)(name),
        strip: strip ?? 1
    }, fileList));`;
  if(!source.includes(old))throw new Error('Expo extraction changed; review tar compatibility before installation.');
  source=source.replace(old,`${marker}
    async function* chunks() { for await (const chunk of stream) { hash.update(chunk); yield chunk; } }
    await (0, _tar().extract)({
        input: chunks(), cwd, filter,
        onEntry: (0, _createFileTransform.createEntryResolver)(name),
        strip: strip ?? 1
    }, fileList);`);
  fs.writeFileSync(target,source);
}
