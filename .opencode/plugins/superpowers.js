/**
 * OpenCode.ai용 Superpowers 플러그인
 *
 * 시스템 프롬프트 변환을 통해 superpowers 부트스트랩 컨텍스트를 주입한다.
 * 설정 hook을 통해 skills 디렉터리를 자동 등록한다(심볼릭 링크 불필요).
 */

import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 단순 frontmatter 추출(부트스트랩에서 skills-core 의존성을 피하기 위함)
const extractAndStripFrontmatter = (content) => {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { frontmatter: {}, content };

  const frontmatterStr = match[1];
  const body = match[2];
  const frontmatter = {};

  for (const line of frontmatterStr.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0) {
      const key = line.slice(0, colonIdx).trim();
      const value = line.slice(colonIdx + 1).trim().replace(/^["']|["']$/g, '');
      frontmatter[key] = value;
    }
  }

  return { frontmatter, content: body };
};

// 경로 정규화: 공백 제거, ~ 확장, 절대 경로로 해석
const normalizePath = (p, homeDir) => {
  if (!p || typeof p !== 'string') return null;
  let normalized = p.trim();
  if (!normalized) return null;
  if (normalized.startsWith('~/')) {
    normalized = path.join(homeDir, normalized.slice(2));
  } else if (normalized === '~') {
    normalized = homeDir;
  }
  return path.resolve(normalized);
};

export const SuperpowersPlugin = async ({ client, directory }) => {
  const homeDir = os.homedir();
  const superpowersSkillsDir = path.resolve(__dirname, '../../skills');
  const envConfigDir = normalizePath(process.env.OPENCODE_CONFIG_DIR, homeDir);
  const configDir = envConfigDir || path.join(homeDir, '.config/opencode');

  // 부트스트랩 콘텐츠를 생성하는 헬퍼
  const getBootstrapContent = () => {
    // using-superpowers 스킬을 로드 시도
    const skillPath = path.join(superpowersSkillsDir, 'using-superpowers', 'SKILL.md');
    if (!fs.existsSync(skillPath)) return null;

    const fullContent = fs.readFileSync(skillPath, 'utf8');
    const { content } = extractAndStripFrontmatter(fullContent);

    const toolMapping = `**OpenCode용 도구 매핑:**
스킬이 본인에게 없는 도구를 참조할 때는 OpenCode 동등물로 대체하세요:
- \`TodoWrite\` → \`todowrite\`
- subagent를 쓰는 \`Task\` 도구 → OpenCode의 subagent 시스템 사용 (@mention)
- \`Skill\` 도구 → OpenCode의 네이티브 \`skill\` 도구
- \`Read\`, \`Write\`, \`Edit\`, \`Bash\` → 본인의 네이티브 도구

스킬을 나열하고 로드하려면 OpenCode의 네이티브 \`skill\` 도구를 사용하세요.`;

    return `<EXTREMELY_IMPORTANT>
You have superpowers.

**IMPORTANT: The using-superpowers skill content is included below. It is ALREADY LOADED - you are currently following it. Do NOT use the skill tool to load "using-superpowers" again - that would be redundant.**

${content}

${toolMapping}
</EXTREMELY_IMPORTANT>`;
  };

  return {
    // OpenCode가 superpowers 스킬을 발견하도록 라이브 설정에 skills 경로를 주입.
    // 수동 심볼릭 링크나 설정 파일 편집 없이 동작한다.
    // Config.get()이 캐시된 싱글톤을 반환하기 때문에 가능하다 — 여기서의 수정은
    // 나중에 스킬이 lazy하게 발견될 때 보인다.
    config: async (config) => {
      config.skills = config.skills || {};
      config.skills.paths = config.skills.paths || [];
      if (!config.skills.paths.includes(superpowersSkillsDir)) {
        config.skills.paths.push(superpowersSkillsDir);
      }
    },

    // 각 세션의 첫 사용자 메시지에 부트스트랩을 주입.
    // 시스템 메시지 대신 사용자 메시지를 쓰는 이유:
    //   1. 매 턴 반복되는 시스템 메시지의 토큰 부풀림 회피 (#750)
    //   2. 다중 시스템 메시지가 Qwen 등 일부 모델을 망가뜨리는 문제 회피 (#894)
    'experimental.chat.messages.transform': async (_input, output) => {
      const bootstrap = getBootstrapContent();
      if (!bootstrap || !output.messages.length) return;
      const firstUser = output.messages.find(m => m.info.role === 'user');
      if (!firstUser || !firstUser.parts.length) return;
      // 한 번만 주입
      if (firstUser.parts.some(p => p.type === 'text' && p.text.includes('EXTREMELY_IMPORTANT'))) return;
      const ref = firstUser.parts[0];
      firstUser.parts.unshift({ ...ref, type: 'text', text: bootstrap });
    }
  };
};
