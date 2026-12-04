import { PluginSettingTab, type SettingDefinitionItem, type Setting } from 'obsidian';
import { sponsorsSettingItems, proNoticeKind, renderProValueCard } from './license/github-obsidian';
import { PRO_UI, isPro } from './pro';
import type SteadyInlineMathPlugin from './main';
import { helloSettingItems } from './hello/settings';

export interface SteadyInlineMathSettings { enabled: boolean; folderRules: string }
export const DEFAULT_SETTINGS: SteadyInlineMathSettings = { enabled: true, folderRules: '' };
export function normalizeSettings(saved: Partial<SteadyInlineMathSettings> | null | undefined): SteadyInlineMathSettings {
	const s = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
	return { enabled: typeof s.enabled === 'boolean' ? s.enabled : true, folderRules: typeof s.folderRules === 'string' ? s.folderRules : '' };
}
export class SteadyInlineMathSettingTab extends PluginSettingTab {
	constructor(app: ConstructorParameters<typeof PluginSettingTab>[0], readonly owner: SteadyInlineMathPlugin) { super(app, owner); }
	getSettingDefinitions(): SettingDefinitionItem[] {
		// The product rows, then the "More from NoteMods" card (packages/hello).
		return [...this.productSettingDefinitions(), ...helloSettingItems()];
	}

	productSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{ name: 'Pro catalog value', visible: () => !this.owner.pro || proNoticeKind(this.owner.pro) === 'pitch', render: (setting: Setting) => { setting.settingEl.empty(); renderProValueCard(setting.settingEl, { pluginId: 'steady-inline-math', surface: 'settings', detail: PRO_UI.proSummary, proFeatures: ['Define per-folder include and exclude rules to control where the Live Preview guard runs', 'Override parent exclusions with specific child folder rules such as +Archive/Study', 'Open the side equation panel to list eligible inline equations and line numbers for the active note'] }); } }, ...(this.owner.pro ? sponsorsSettingItems(this.owner.pro, PRO_UI) : []),
			{ name: 'Enable guard', desc: 'Add temporary braces while you edit an inline equation in Live Preview.', control: { type: 'toggle', key: 'enabled', defaultValue: true } },
			{ name: 'Folder rules (Pro)', desc: 'One rule per line. Use -Archive to skip a folder. Use +Archive/Study to enable a child folder. Outside the rules, the guard stays on.', control: { type: 'textarea', key: 'folderRules', defaultValue: '', disabled: () => !isPro() } },
		];
	}
	async setControlValue(key: string, value: unknown): Promise<void> {
		if (key === 'folderRules' && !isPro()) return;
		await super.setControlValue(key, value);
		this.owner.settings = normalizeSettings(this.owner.settings);
		this.owner.guard.refresh();
	}
}
