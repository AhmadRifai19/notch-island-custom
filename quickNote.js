import GLib from 'gi://GLib';
import Gio from 'gi://Gio';

const NOTES_DIR = GLib.get_user_config_dir() + '/notch-island';
const NOTES_FILE = NOTES_DIR + '/notes.json';

export class QuickNote {
    constructor() {
        this._notes = [];
        this._ensureDir();
        this._load();
    }

    get notes() {
        return [...this._notes];
    }

    _ensureDir() {
        try {
            const dir = Gio.File.new_for_path(NOTES_DIR);
            if (!dir.query_exists())
                dir.make_directory_with_parents(null);
        } catch {}
    }

    _load() {
        try {
            const file = Gio.File.new_for_path(NOTES_FILE);
            if (!file.query_exists()) {
                this._notes = [];
                return;
            }
            const [ok, content] = file.load_contents_sync();
            if (ok)
                this._notes = JSON.parse(content.toString());
            else
                this._notes = [];
        } catch {
            this._notes = [];
        }
    }

    _save() {
        try {
            this._ensureDir();
            const file = Gio.File.new_for_path(NOTES_FILE);
            const json = JSON.stringify(this._notes, null, 2);
            file.replace_sync(json, null, false, Gio.FileCreateFlags.NONE, null);
        } catch {
            // Ignore save errors
        }
    }

    add(text) {
        if (!text || !text.trim())
            return;
        const note = {
            text: text.trim(),
            created: GLib.DateTime.new_now_local().format('%H:%M'),
        };
        this._notes.unshift(note);
        this._save();
    }

    remove(index) {
        if (index >= 0 && index < this._notes.length) {
            this._notes.splice(index, 1);
            this._save();
        }
    }

    clear() {
        this._notes = [];
        this._save();
    }
}
