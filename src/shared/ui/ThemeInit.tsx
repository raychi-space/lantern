const restoreTheme =
  "try{if(localStorage.getItem('lantern-theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}"

export function ThemeInit() {
  return <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
}
