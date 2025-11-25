const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database');
const { sendLog } = require('../logger');

module.exports = {
    name: 'add',
    description: 'إضافة أوامر، رولات، أو منتجات',
    async execute(message, args, client) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply('❌ يجب أن تكون أدمن لاستخدام هذا الأمر!');
        }

        const guildId = message.guild.id;
        const subCommand = args[0]?.toLowerCase();

        if (subCommand === 'cmd') {
            const commandName = args[1];
            const commandResponse = args.slice(2).join(' ');

            if (!commandName || !commandResponse) {
                return message.reply('❌ الاستخدام: `-add cmd <اسم_الأمر> <الرد>`\nمثال: `-add cmd rules قوانين السرفر هي...`');
            }

            const customCommands = db.get(`customCommands_${guildId}`) || {};
            customCommands[commandName] = commandResponse;
            db.set(`customCommands_${guildId}`, customCommands);

            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('✅ تم إضافة الأمر بنجاح!')
                .setDescription(`**الأمر:** \`${commandName}\`\n**الرد:** ${commandResponse}`)
                .setFooter({ text: 'Custom Commands System' })
                .setTimestamp();

            await sendLog(message, '📝 تم إضافة أمر جديد', `**الأمر:** \`${commandName}\`\n**الرد:** ${commandResponse}`, '#00FF00');

            return message.reply({ embeds: [embed] });
        }

        else if (subCommand === 'roles') {
            const role = message.mentions.roles.first();
            
            if (!role) {
                return message.reply('❌ الاستخدام: `-add ROLES @رول`\nمثال: `-add ROLES @Admin`');
            }

            const adminRoles = db.get(`adminRoles_${guildId}`) || [];
            
            if (adminRoles.includes(role.id)) {
                return message.reply('❌ هذا الرول مضاف بالفعل كرول إداري!');
            }

            adminRoles.push(role.id);
            db.set(`adminRoles_${guildId}`, adminRoles);

            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('✅ تم إضافة رول الإدارة بنجاح!')
                .setDescription(`**الرول:** ${role}\n\nسيتم إشعار أصحاب هذا الرول عند فتح تكت جديد.`)
                .setFooter({ text: 'Admin Roles System' })
                .setTimestamp();

            await sendLog(message, '👥 تم إضافة رول إداري', `**الرول:** ${role}`, '#00FF00');

            return message.reply({ embeds: [embed] });
        }

        else if (subCommand === 'product') {
            // البحث عن كلمة "emoji" في الأرجومنتات
            const emojiIndex = args.findIndex(arg => arg.toLowerCase() === 'emoji');
            
            if (emojiIndex === -1 || emojiIndex === 1) {
                const embed = new EmbedBuilder()
                    .setColor('#FFD700')
                    .setTitle('📝 طريقة إضافة منتج')
                    .setDescription('**الاستخدام الصحيح:**\n```\n-add product اسم_المنتج emoji 🛡️ الوصف_هنا\n```\n\n**أمثلة:**\n```\n-add product perm spoofer emoji 🛡️ أقوى سبوفر في السوق\n-add product temp spoofer emoji ⏱️ سبوفر مؤقت عالي الجودة\n-add product black ops hack emoji 🎮 هاك بلاك أوبس احترافي\n-add product نيترو emoji 💎 خدمة نيترو ديسكورد\n```\n\n**تذكر:** استخدم إيموجيات Discord المتحركة أو العادية!')
                    .setFooter({ text: 'Products System' })
                    .setTimestamp();
                
                return message.reply({ embeds: [embed] });
            }

            const productName = args.slice(1, emojiIndex).join(' ');
            const emoji = args[emojiIndex + 1];
            const productDescription = args.slice(emojiIndex + 2).join(' ');

            if (!productName || !emoji || !productDescription) {
                const embed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('❌ بيانات ناقصة!')
                    .setDescription('**تأكد من أن:**\n✓ اسم المنتج موجود\n✓ كلمة emoji موجودة\n✓ الإيموجي موجود\n✓ الوصف موجود\n\n**مثال:**\n```\n-add product perm spoofer emoji 🛡️ أقوى سبوفر\n```')
                    .setFooter({ text: 'Products System' })
                    .setTimestamp();
                
                return message.reply({ embeds: [embed] });
            }

            const customProducts = db.get(`products_${guildId}`) || [];
            const productId = `custom_${Date.now()}`;
            
            customProducts.push({
                id: productId,
                name: productName,
                description: productDescription,
                emoji: emoji
            });

            db.set(`products_${guildId}`, customProducts);

            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('✅ تم إضافة المنتج بنجاح!')
                .addFields(
                    { name: '📦 المنتج', value: `${emoji} **${productName}**`, inline: true },
                    { name: '📝 الوصف', value: productDescription, inline: false },
                    { name: '⚠️ تنبيه', value: 'اكتب `-setup` لتحديث قائمة المنتجات', inline: false }
                )
                .setFooter({ text: 'Products System' })
                .setTimestamp();

            await sendLog(message, '📦 تم إضافة منتج جديد', `**المنتج:** ${emoji} ${productName}\n**الوصف:** ${productDescription}`, '#00FF00');

            return message.reply({ embeds: [embed] });
        }

        else {
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('📝 أمر Add - التعليمات')
                .setDescription('**الاستخدامات المتاحة:**\n\n' +
                    '**1️⃣ إضافة أمر مخصص:**\n`-add cmd <اسم_الأمر> <الرد>`\n`-add cmd rules قوانين السرفر هي...`\n\n' +
                    '**2️⃣ إضافة رول إداري:**\n`-add ROLES @رول`\n`-add ROLES @Admin`\n\n' +
                    '**3️⃣ إضافة منتج:**\n`-add product <الاسم> emoji <الإيموجي> <الوصف>`\n`-add product perm spoofer emoji 🛡️ أقوى سبوفر`')
                .setFooter({ text: 'Add Command System' })
                .setTimestamp();

            return message.reply({ embeds: [embed] });
        }
    },
};
