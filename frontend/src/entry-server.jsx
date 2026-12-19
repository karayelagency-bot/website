import { renderToString } from 'react-dom/server';
import App from './site/App.jsx';
export const render = (page) => renderToString(<App page={page} />);
