const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const db = require('../database');

module.exports = {
    name: 'setup',
    description: 'إعداد نظام التكت',
    async execute(message, args, client) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply('❌ يجب أن تكون أدمن لاستخدام هذا الأمر!');
        }

        const guildId = message.guild.id;

        let category = message.guild.channels.cache.find(c => c.name === 'tickets' && c.type === ChannelType.GuildCategory);
        
        if (!category) {
            category = await message.guild.channels.create({
                name: 'tickets',
                type: ChannelType.GuildCategory,
            });
        }

        db.set(`ticketCategory_${guildId}`, category.id);

        const embed = new EmbedBuilder()
            .setColor('#00FFEB')
            .setTitle('🎫 نظام التكت')
            .setDescription('مرحباً بك في نظام التكت!\n\nاختر المنتج من القائمة أدناه لفتح تكت:\n\nسيتم الرد عليك في أقرب وقت ممكن! 💙')
            .setFooter({ text: 'Ticket System' })
            .setTimestamp();

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('ticket_menu')
            .setPlaceholder('اختر المنتج المطلوب...');

        const customProducts = db.get(`products_${guildId}`) || [];
        
        if (customProducts.length === 0) {
            selectMenu.addOptions({
                label: 'لا توجد منتجات',
                description: 'أضف منتجات باستخدام -add product',
                value: 'none',
                emoji: '📦',
            });
        } else {
            customProducts.forEach(product => {
                if (selectMenu.options.length < 25) {
                    selectMenu.addOptions({
                        label: product.name,
                        description: product.description || 'منتج مخصص',
                        value: product.id,
                        emoji: product.emoji || '📦',
                    });
                }
            });
        }

        const row = new ActionRowBuilder().addComponents(selectMenu);

        await message.reply({ embeds: [embed], components: [row] });
    },
};
