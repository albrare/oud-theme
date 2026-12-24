/**
 * Optional `<head>` tags from merchant settings. React 19 hoists `<meta>` and `<link>` rendered
 * anywhere into `<head>`, on the server too.
 *  - `ios_app_id`: Safari's official «download the app» banner (`apple-itunes-app`).
 *  - `llms_txt_url`: an `llms.txt` guide to the store for AI assistants (https only).
 */
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { storeTools } from '../../lib/storeTools';

export function HeadExtras() {
  const { theme } = useTwilight();
  const s = storeTools(theme?.settings as Record<string, unknown> | undefined);
  if (!s.iosAppId && !s.llmsTxtUrl) return null;
  return (
    <>
      {s.iosAppId && <meta name="apple-itunes-app" content={`app-id=${s.iosAppId}`} />}
      {s.llmsTxtUrl && <link rel="alternate" type="text/markdown" title="llms.txt" href={s.llmsTxtUrl} />}
    </>
  );
}
