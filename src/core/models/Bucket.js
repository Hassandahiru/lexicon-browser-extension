import { v4 as uuidv4 } from 'uuid';

export class Bucket {
    constructor(data = {}) {
        this.id = data.id || null;
        this.uuid = data.uuid || uuidv4();
        this.name = data.name || '';
        this.description = data.description || '';
        this.color = data.color || '#1976D2'; // Default Material Blue
        this.createdAt = data.createdAt || new Date();
        this.updatedAt = data.updatedAt || new Date();
        this.isDefault = data.isDefault || false;
        this.sortOrder = data.sortOrder || 0;
        this.isArchived = data.isArchived || false;
    }

    static createDefault() {
        return new Bucket({
            name: 'General',
            description: 'Default bucket for new words',
            color: '#1976D2',
            isDefault: true,
            sortOrder: 0
        });
    }

    static fromJSON(json) {
        const bucketData = typeof json === 'string' ? JSON.parse(json) : json;
        return new Bucket({
            ...bucketData,
            createdAt: bucketData.createdAt ? new Date(bucketData.createdAt) : new Date(),
            updatedAt: bucketData.updatedAt ? new Date(bucketData.updatedAt) : new Date()
        });
    }

    toJSON() {
        return {
            id: this.id,
            uuid: this.uuid,
            name: this.name,
            description: this.description,
            color: this.color,
            createdAt: this.createdAt.toISOString(),
            updatedAt: this.updatedAt.toISOString(),
            isDefault: this.isDefault,
            sortOrder: this.sortOrder,
            isArchived: this.isArchived
        };
    }

    // Validation
    isValid() {
        return this.name && this.name.trim().length > 0;
    }

    // Update methods
    setName(name) {
        this.name = name.trim();
        this.updatedAt = new Date();
        return this;
    }

    setDescription(description) {
        this.description = description.trim();
        this.updatedAt = new Date();
        return this;
    }

    setColor(color) {
        // Validate hex color format
        if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color)) {
            this.color = color;
            this.updatedAt = new Date();
        }
        return this;
    }

    setSortOrder(order) {
        this.sortOrder = order;
        this.updatedAt = new Date();
        return this;
    }

    // Archive methods
    archive() {
        this.isArchived = true;
        this.updatedAt = new Date();
        return this;
    }

    unarchive() {
        this.isArchived = false;
        this.updatedAt = new Date();
        return this;
    }

    toggleArchive() {
        this.isArchived = !this.isArchived;
        this.updatedAt = new Date();
        return this;
    }

    // Default bucket methods
    makeDefault() {
        this.isDefault = true;
        this.updatedAt = new Date();
        return this;
    }

    removeDefault() {
        this.isDefault = false;
        this.updatedAt = new Date();
        return this;
    }

    // Utility methods
    getDaysOld() {
        return Math.floor((new Date() - this.createdAt) / (1000 * 60 * 60 * 24));
    }

    getColorRGB() {
        const hex = this.color.replace('#', '');
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        return { r, g, b };
    }

    getColorRGBA(alpha = 1) {
        const { r, g, b } = this.getColorRGB();
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    // Get lighter/darker variations of the color
    getLighterColor(percent = 20) {
        const { r, g, b } = this.getColorRGB();
        const factor = (100 + percent) / 100;
        
        const newR = Math.min(255, Math.round(r * factor));
        const newG = Math.min(255, Math.round(g * factor));
        const newB = Math.min(255, Math.round(b * factor));
        
        return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
    }

    getDarkerColor(percent = 20) {
        const { r, g, b } = this.getColorRGB();
        const factor = (100 - percent) / 100;
        
        const newR = Math.max(0, Math.round(r * factor));
        const newG = Math.max(0, Math.round(g * factor));
        const newB = Math.max(0, Math.round(b * factor));
        
        return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
    }

    // Clone the bucket
    clone() {
        return new Bucket(this.toJSON());
    }

    // Summary for display
    getSummary() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            color: this.color,
            isDefault: this.isDefault,
            isArchived: this.isArchived,
            daysOld: this.getDaysOld()
        };
    }

    // Predefined color palette
    static getColorPalette() {
        return [
            { name: 'Blue', value: '#1976D2' },
            { name: 'Teal', value: '#00695C' },
            { name: 'Green', value: '#388E3C' },
            { name: 'Orange', value: '#F57C00' },
            { name: 'Red', value: '#D32F2F' },
            { name: 'Purple', value: '#7B1FA2' },
            { name: 'Indigo', value: '#303F9F' },
            { name: 'Pink', value: '#C2185B' },
            { name: 'Brown', value: '#5D4037' },
            { name: 'Grey', value: '#455A64' },
            { name: 'Light Blue', value: '#0288D1' },
            { name: 'Light Green', value: '#689F38' },
            { name: 'Lime', value: '#AFB42B' },
            { name: 'Amber', value: '#FFA000' },
            { name: 'Deep Orange', value: '#E64A19' },
            { name: 'Deep Purple', value: '#512DA8' }
        ];
    }

    // Get a random color from the palette
    static getRandomColor() {
        const palette = this.getColorPalette();
        return palette[Math.floor(Math.random() * palette.length)].value;
    }

    // Validation for bucket names
    static validateName(name) {
        const trimmed = name.trim();
        return {
            isValid: trimmed.length > 0 && trimmed.length <= 50,
            error: trimmed.length === 0 ? 'Bucket name cannot be empty' :
                   trimmed.length > 50 ? 'Bucket name cannot exceed 50 characters' : null
        };
    }

    // Common bucket presets
    static getPresets() {
        return [
            {
                name: 'Academic',
                description: 'Words for academic or scholarly contexts',
                color: '#1976D2'
            },
            {
                name: 'Business',
                description: 'Professional and business vocabulary',
                color: '#00695C'
            },
            {
                name: 'Literature',
                description: 'Words from books and literary works',
                color: '#7B1FA2'
            },
            {
                name: 'Daily Use',
                description: 'Common words for everyday conversation',
                color: '#388E3C'
            },
            {
                name: 'Technical',
                description: 'Technical and scientific terminology',
                color: '#F57C00'
            },
            {
                name: 'Foreign',
                description: 'Words from other languages',
                color: '#D32F2F'
            }
        ];
    }
}

export default Bucket;