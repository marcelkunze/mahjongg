import './styles.css';
import { MahjonggApp } from './ui';

function bootstrap(): void {
  const appRoot = document.querySelector<HTMLElement>('#app');
  if (!appRoot) {
    throw new Error('Missing #app container');
  }
  new MahjonggApp(appRoot);
}

bootstrap();
