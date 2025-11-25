const { EmbedBuilder, PermissionFlagsBits, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const db = require('../database');

module.exports = {
    name: 'remove',
    description: 'حذف أوامر مخصصة أو رولات إدارية أو منتجات',
    async execute(message, args, client) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply('❌ يجب أن تكون أدمن لاستخدام هذا الأمر!');
        }

        const guildId = message.guild.id;
        const subCommand = args[0]?.toLowerCase();

        // إذا لم يحدد أي خيار، عرض منيو الاختيار
        if (!subCommand) {
            const selectMenu = new StringSelectMenuBuilder()
                .setCustomId('remove_type_menu')
                .setPlaceholder('اختر نوع الحذف...')
                .addOptions(
                    {
                        label: 'حذف أمر مخصص',
                        description: 'حذف أمر من الأوامر المخصصة',
                        value: 'remove_cmd_type',
                        emoji: '📝',
                    },
                    {
                        label: 'حذف رول إداري',
                        description: 'إزالة رول من الرولات الإدارية',
                        value: 'remove_role_type',
                        emoji: '👥',
                    },
                    {
                        label: 'حذف منتج',
                        description: 'حذف منتج من قائمة المنتجات',
                        value: 'remove_product_type',
                        emoji: '🗑️',
                    }
                );

            const row = new ActionRowBuilder().addComponents(selectMenu);

            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🗑️ منيو الحذف')
                .setDescription('اختر ما الذي تريد حذفه:')
                .setFooter({ text: 'Remove System' })
                .setTimestamp();

            await message.reply({ embeds: [embed], components: [row] });
            return;
        }

        if (subCommand === 'cmd') {
            const commandName = args[1];

            if (!commandName) {
                return message.reply('❌ الاستخدام: `-remove cmd <اسم_الأمر>`');
            }

            const customCommands = db.get(`customCommands_${guildId}`) || {};
            
            if (!customCommands[commandName]) {
                return message.reply('❌ هذا الأمر غير موجود!');
            }

            delete customCommands[commandName];
            db.set(`customCommands_${guildId}`, customCommands);

            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('🗑️ تم حذف الأمر بنجاح!')
                .setDescription(`**الأمر:** \`${commandName}\`\n\nتم حذفه من قائمة الأوامر المخصصة.`)
                .setFooter({ text: 'Custom Commands System' })
                .setTimestamp();

            return message.reply({ embeds: [embed] });
        }

        else if (subCommand === 'role') {
            const role = message.mentions.roles.first();
            
            if (!role) {
                return message.reply('❌ الاستخدام: `-remove role @رول`');
            }

            const adminRoles = db.get(`adminRoles_${guildId}`) || [];
            
            if (!adminRoles.includes(role.id)) {
                return message.reply('❌ هذا الرول ليس رول إداري!');
            }

            const newAdminRoles = adminRoles.filter(id => id !== role.id);
            db.set(`adminRoles_${guildId}`, newAdminRoles);

            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('🗑️ تم حذف رول الإدارة بنجاح!')
                .setDescription(`**الرول:** ${role}\n\nتم حذفه من قائمة الرولات الإدارية.`)
                .setFooter({ text: 'Admin Roles System' })
                .setTimestamp();

            return message.reply({ embeds: [embed] });
        }

        else if (subCommand === 'product') {
            const customProducts = db.get(`products_${guildId}`) || [];

            if (customProducts.length === 0) {
                return message.reply('❌ لا توجد منتجات للحذف!');
            }

            const deleteMenu = new StringSelectMenuBuilder()
                .setCustomId('remove_product_menu')
                .setPlaceholder('🗑️ اختر منتج لحذفه...');

            customProducts.slice(0, 25).forEach(product => {
                deleteMenu.addOptions({
                    label: product.name,
                    description: product.description || 'اضغط للحذف',
                    value: product.id,
                    emoji: '🗑️',
                });
            });

            const row = new ActionRowBuilder().addComponents(deleteMenu);

            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🗑️ حذف منتج')
                .setDescription('اختر المنتج اللي بدك تحذفه من القائمة أدناه:')
                .setFooter({ text: 'Products System' })
                .setTimestamp();

            await message.reply({ embeds: [embed], components: [row] });
            return;
        }

        else {
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('📝 أمر Remove - التعليمات')
                .setDescription('**الاستخدامات المتاحة:**\n\n' +
                    '**1️⃣ حذف مباشر:**\n`-remove` - فتح منيو الاختيار\n\n' +
                    '**2️⃣ حذف أمر مخصص:**\n`-remove cmd <اسم_الأمر>`\n`-remove cmd rules`\n\n' +
                    '**3️⃣ حذف رول إداري:**\n`-remove role @رول`\n`-remove role @Admin`\n\n' +
                    '**4️⃣ حذف منتج (منيو):**\n`-remove product`\nسيعطيك منيو باختيار المنتجات')
                .setFooter({ text: 'Remove Command System' })
                .setTimestamp();

            return message.reply({ embeds: [embed] });
        }
    },
};
