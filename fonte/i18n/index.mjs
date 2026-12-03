// Línguas do site, na ordem do menu. 'pt' fica na raiz (/); as outras em /<código>/.
// 'en' precisa vir antes das línguas de alfabeto não latino (elas reaproveitam os slugs em inglês).
import pt from './pt.mjs';
import en from './en.mjs';
import es from './es.mjs';
import fr from './fr.mjs';
import de from './de.mjs';
import ru from './ru.mjs';
import ar from './ar.mjs';
import hi from './hi.mjs';
import zh from './zh.mjs';
import ja from './ja.mjs';
export const LINGUAS = [pt, en, es, fr, de, ru, ar, hi, zh, ja];
