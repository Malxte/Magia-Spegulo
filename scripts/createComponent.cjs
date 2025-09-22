const prompts = require('prompts');
const fs = require('fs');
const path = require('path');

// Converters
const toPascalCase = (str) => str.match(/[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+/g).map(x => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).join('');
const toSnakeCase = (str) => str.match(/[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+/g).map(x => x.toLowerCase()).join('_');

async function createComponent() {
  const response = await prompts([
    {
      type: 'text',
      name: 'name',
      message: 'Name of the new component? (e.g., "Weather")',
      validate: value => value.trim() === '' ? 'Name cannot be empty' : true
    }
  ]);

  if (!response.name) {
    console.log('\nComponent creation cancelled.');
    return;
  }

  const componentNamePascal = toPascalCase(response.name);
  const componentNameSnake = toSnakeCase(componentNamePascal);
  const commandName = `command_${componentNameSnake}`;

  // --- Frontend Paths and Content ---
  const feDir = path.join(__dirname, '..', 'src', 'components', componentNamePascal);
  if (fs.existsSync(feDir)) {
    console.error(`\nError: Component "${componentNamePascal}" already exists.`);
    return;
  }
  fs.mkdirSync(feDir, { recursive: true });

  const tsxContent = `import React, { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import './${componentNamePascal}.css';

const ${componentNamePascal}: React.FC = () => {
  const [backendMsg, setBackendMsg] = useState('');

  useEffect(() => {
    invoke('${commandName}', { name: 'Frontend' })
      .then(msg => setBackendMsg(msg as string))
      .catch(console.error);
  }, []);

  return (
    <div className="${componentNameSnake}-widget">
      <h3>${componentNamePascal}</h3>
      <p>Message from backend:</p>
      <p className="backend-msg">{backendMsg || 'Loading...'}</p>
    </div>
  );
};

export default ${componentNamePascal};
`;
  fs.writeFileSync(path.join(feDir, `${componentNamePascal}.tsx`), tsxContent);

  const cssContent = `.${componentNameSnake}-widget {
  width: 100%;
  height: 100%;
  text-align: center;
}
.backend-msg {
  background-color: #444;
  padding: 8px;
  border-radius: 4px;
  font-family: monospace;
  word-wrap: break-word;
}
`;
  fs.writeFileSync(path.join(feDir, `${componentNamePascal}.css`), cssContent);

  // --- Backend (Tauri) Paths and Content ---
  const beDir = path.join(__dirname, '..', 'src-tauri', 'src');
  const rustFileContent = `#[tauri::command]
pub fn ${commandName}(name: &str) -> String {
    format!("Hello, {}! This is the ${componentNamePascal} backend.", name)
}
`;
  fs.writeFileSync(path.join(beDir, `${componentNameSnake}.rs`), rustFileContent);

  // --- Modify lib.rs to register the new module and command ---
  const libRsPath = path.join(beDir, 'lib.rs');
  let libRsContent = fs.readFileSync(libRsPath, 'utf8');

  // Add `pub mod new_module;`
  libRsContent = `pub mod ${componentNameSnake};
` + libRsContent;

  // Add the new command to the handler, now with module prefix
  const handlerRegex = /(tauri::generate_handler!\s*\[)([^\]]*)(\])/;
  libRsContent = libRsContent.replace(handlerRegex, (match, prefix, commands, suffix) => {
      const commandToAdd = `${componentNameSnake}::${commandName}`;
      if (commands.trim() === '') {
          // Handler is empty, e.g., []
          return `${prefix}${commandToAdd}${suffix}`;
      } else {
          // Handler has commands, e.g., [cmd1, cmd2]
          return `${prefix}${commands.trim()}, ${commandToAdd}${suffix}`;
      }
  });
  fs.writeFileSync(libRsPath, libRsContent);

  console.log(`\nSuccessfully created full-stack component '${componentNamePascal}'!
  - Frontend: src/components/${componentNamePascal}/
  - Backend:  src-tauri/src/${componentNameSnake}.rs

File 'src-tauri/src/lib.rs' was automatically updated.
Restart your Tauri development server to see the changes.
`);
}

createComponent();