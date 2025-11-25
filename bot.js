const { Client, GatewayIntentBits, Partials, Collection, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, PermissionFlagsBits, ChannelType, ButtonBuilder, ButtonStyle } = require('discord.js');
const fs = require('fs');
const chalk = require('chalk');
const figlet = require('figlet');
const db = require('./database');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
    ],
    partials: [Partials.Channel, Partials.Message]
});

client.commands = new Collection();

const commandFiles = fs.readdirSync('./commands').filter(file => file.endsWith('.js'));
for (const file of commandFiles) {
    const command = require(`./commands/${file}`);
    client.commands.set(command.name, command);
    console.log(chalk.blue.bold('Loading command ') + chalk.red.bold(`"${command.name}"`));
}

client.on('ready', () => {
    console.log(chalk.yellow.bold(figlet.textSync('Ticket Bot')));
    console.log(chalk.green.bold(`${client.user.tag} is online!`));
    client.user.setActivity('Ticket System 🎫', { type: 'WATCHING' });
});

client.on('messageCreate', async message => {
    if (message.author.bot) return;
    
    const prefix = process.env.PREFIX || '-';
    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    const command = client.commands.get(commandName);
    if (command) {
        try {
            await command.execute(message, args, client);
        } catch (error) {
            console.error(error);
            message.reply('حدث خطأ أثناء تنفيذ الأمر!');
        }
        return;
    }

    const guildId = message.guild.id;
    const customCommands = db.get(`customCommands_${guildId}`) || {};
    
    if (customCommands[commandName]) {
        const embed = new EmbedBuilder()
            .setColor('#00FFEB')
            .setDescription(customCommands[commandName])
            .setFooter({ text: 'Custom Command' })
            .setTimestamp();
        
        message.reply({ embeds: [embed] });

        // إرسال لوق
        const logChannelId = db.get(`logChannel_${guildId}`);
        if (logChannelId) {
            try {
                const logChannel = await message.guild.channels.fetch(logChannelId);
                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setColor('#00FFEB')
                        .setTitle('📝 تم تنفيذ أمر مخصص')
                        .setDescription(`**الأمر:** \`${commandName}\`\n**الرد:** ${customCommands[commandName]}`)
                        .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL() })
                        .setFooter({ text: 'Ticket Bot Logs' })
                        .setTimestamp();
                    await logChannel.send({ embeds: [logEmbed] });
                }
            } catch (error) {
                console.error('Error sending log:', error);
            }
        }
    }
});

client.on('interactionCreate', async interaction => {
    try {
        if (interaction.isStringSelectMenu()) {
            if (interaction.customId === 'remove_type_menu') {
                const selectedType = interaction.values[0];
                const guildId = interaction.guild.id;

                if (selectedType === 'remove_cmd_type') {
                    const customCommands = db.get(`customCommands_${guildId}`) || {};
                    const commandNames = Object.keys(customCommands);

                    if (commandNames.length === 0) {
                        return interaction.reply({ content: '❌ لا توجد أوامر مخصصة للحذف!', ephemeral: true });
                    }

                    const cmdMenu = new StringSelectMenuBuilder()
                        .setCustomId('remove_cmd_select_menu')
                        .setPlaceholder('اختر الأمر المخصص للحذف...');

                    commandNames.slice(0, 25).forEach(cmdName => {
                        cmdMenu.addOptions({
                            label: cmdName,
                            description: `حذف الأمر: ${cmdName}`,
                            value: cmdName,
                            emoji: '📝',
                        });
                    });

                    const row = new ActionRowBuilder().addComponents(cmdMenu);
                    const embed = new EmbedBuilder()
                        .setColor('#FFD700')
                        .setTitle('📝 حذف أمر مخصص')
                        .setDescription('اختر الأمر اللي بدك تحذفه:')
                        .setFooter({ text: 'Commands System' })
                        .setTimestamp();

                    await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
                } else if (selectedType === 'remove_role_type') {
                    const adminRoles = db.get(`adminRoles_${guildId}`) || [];

                    if (adminRoles.length === 0) {
                        return interaction.reply({ content: '❌ لا توجد رولات إدارية للحذف!', ephemeral: true });
                    }

                    const roleMenu = new StringSelectMenuBuilder()
                        .setCustomId('remove_role_select_menu')
                        .setPlaceholder('اختر الرول الإداري للحذف...');

                    const guild = interaction.guild;
                    adminRoles.forEach(roleId => {
                        const role = guild.roles.cache.get(roleId);
                        if (role) {
                            roleMenu.addOptions({
                                label: role.name,
                                description: `حذف الرول: ${role.name}`,
                                value: roleId,
                                emoji: '👥',
                            });
                        }
                    });

                    if (roleMenu.options.length === 0) {
                        return interaction.reply({ content: '❌ لا توجد رولات إدارية صالحة!', ephemeral: true });
                    }

                    const row = new ActionRowBuilder().addComponents(roleMenu);
                    const embed = new EmbedBuilder()
                        .setColor('#FFD700')
                        .setTitle('👥 حذف رول إداري')
                        .setDescription('اختر الرول اللي بدك تحذفه:')
                        .setFooter({ text: 'Admin Roles System' })
                        .setTimestamp();

                    await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
                } else if (selectedType === 'remove_product_type') {
                    const customProducts = db.get(`products_${guildId}`) || [];

                    if (customProducts.length === 0) {
                        return interaction.reply({ content: '❌ لا توجد منتجات للحذف!', ephemeral: true });
                    }

                    const prodMenu = new StringSelectMenuBuilder()
                        .setCustomId('remove_product_menu')
                        .setPlaceholder('اختر المنتج للحذف...');

                    customProducts.slice(0, 25).forEach(product => {
                        prodMenu.addOptions({
                            label: product.name,
                            description: product.description || 'اضغط للحذف',
                            value: product.id,
                            emoji: '🗑️',
                        });
                    });

                    const row = new ActionRowBuilder().addComponents(prodMenu);
                    const embed = new EmbedBuilder()
                        .setColor('#FFD700')
                        .setTitle('🗑️ حذف منتج')
                        .setDescription('اختر المنتج اللي بدك تحذفه:')
                        .setFooter({ text: 'Products System' })
                        .setTimestamp();

                    await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
                }
                return;
            }

            if (interaction.customId === 'remove_cmd_select_menu') {
                const cmdName = interaction.values[0];
                const guildId = interaction.guild.id;
                const customCommands = db.get(`customCommands_${guildId}`) || {};

                if (!customCommands[cmdName]) {
                    return interaction.reply({ content: '❌ الأمر غير موجود!', ephemeral: true });
                }

                delete customCommands[cmdName];
                db.set(`customCommands_${guildId}`, customCommands);

                const embed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('🗑️ تم حذف الأمر بنجاح!')
                    .setDescription(`**الأمر:** \`${cmdName}\``)
                    .setFooter({ text: 'Custom Commands System' })
                    .setTimestamp();

                // إرسال لوق
                const logChannelId = db.get(`logChannel_${guildId}`);
                if (logChannelId) {
                    try {
                        const logChannel = await interaction.guild.channels.fetch(logChannelId);
                        if (logChannel) {
                            const logEmbed = new EmbedBuilder()
                                .setColor('#FF0000')
                                .setTitle('🗑️ تم حذف أمر')
                                .setDescription(`**الأمر:** \`${cmdName}\``)
                                .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
                                .setFooter({ text: 'Ticket Bot Logs' })
                                .setTimestamp();
                            await logChannel.send({ embeds: [logEmbed] });
                        }
                    } catch (error) {
                        console.error('Error sending log:', error);
                    }
                }

                await interaction.reply({ embeds: [embed], ephemeral: true });
                return;
            }

            if (interaction.customId === 'remove_role_select_menu') {
                const roleId = interaction.values[0];
                const guildId = interaction.guild.id;
                const adminRoles = db.get(`adminRoles_${guildId}`) || [];

                if (!adminRoles.includes(roleId)) {
                    return interaction.reply({ content: '❌ الرول غير موجود!', ephemeral: true });
                }

                const newAdminRoles = adminRoles.filter(id => id !== roleId);
                db.set(`adminRoles_${guildId}`, newAdminRoles);

                const role = interaction.guild.roles.cache.get(roleId);
                const embed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('🗑️ تم حذف الرول بنجاح!')
                    .setDescription(`**الرول:** ${role?.name || 'Unknown'}`)
                    .setFooter({ text: 'Admin Roles System' })
                    .setTimestamp();

                // إرسال لوق
                const logChannelId = db.get(`logChannel_${guildId}`);
                if (logChannelId) {
                    try {
                        const logChannel = await interaction.guild.channels.fetch(logChannelId);
                        if (logChannel) {
                            const logEmbed = new EmbedBuilder()
                                .setColor('#FF0000')
                                .setTitle('🗑️ تم حذف رول')
                                .setDescription(`**الرول:** ${role?.name || 'Unknown'}`)
                                .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
                                .setFooter({ text: 'Ticket Bot Logs' })
                                .setTimestamp();
                            await logChannel.send({ embeds: [logEmbed] });
                        }
                    } catch (error) {
                        console.error('Error sending log:', error);
                    }
                }

                await interaction.reply({ embeds: [embed], ephemeral: true });
                return;
            }

            if (interaction.customId === 'remove_product_menu') {
                const productId = interaction.values[0];
                const guildId = interaction.guild.id;
                const adminRoles = db.get(`adminRoles_${guildId}`) || [];
                const isAdmin = interaction.member.permissions.has(PermissionFlagsBits.Administrator) || 
                               interaction.member.roles.cache.some(role => adminRoles.includes(role.id));

                if (!isAdmin) {
                    return interaction.reply({ content: '❌ فقط الإدارة يمكنهم حذف المنتجات!', ephemeral: true });
                }

                const customProducts = db.get(`products_${guildId}`) || [];
                const productIndex = customProducts.findIndex(p => p.id === productId);

                if (productIndex === -1) {
                    return interaction.reply({ content: '❌ المنتج غير موجود!', ephemeral: true });
                }

                const deletedProduct = customProducts[productIndex];
                customProducts.splice(productIndex, 1);
                db.set(`products_${guildId}`, customProducts);

                const embed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('🗑️ تم حذف المنتج بنجاح!')
                    .setDescription(`**المنتج:** ${deletedProduct.emoji} ${deletedProduct.name}\n\nتم حذفه من قائمة المنتجات.`)
                    .setFooter({ text: 'Products System' })
                    .setTimestamp();

                // إرسال لوق
                const logChannelId = db.get(`logChannel_${guildId}`);
                if (logChannelId) {
                    try {
                        const logChannel = await interaction.guild.channels.fetch(logChannelId);
                        if (logChannel) {
                            const logEmbed = new EmbedBuilder()
                                .setColor('#FF0000')
                                .setTitle('🗑️ تم حذف منتج')
                                .setDescription(`**المنتج:** ${deletedProduct.emoji} ${deletedProduct.name}`)
                                .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
                                .setFooter({ text: 'Ticket Bot Logs' })
                                .setTimestamp();
                            await logChannel.send({ embeds: [logEmbed] });
                        }
                    } catch (error) {
                        console.error('Error sending log:', error);
                    }
                }

                await interaction.reply({ embeds: [embed], ephemeral: true });
                return;
            }

            if (interaction.customId === 'ticket_menu') {
                const selectedProduct = interaction.values[0];
                
                const guildId = interaction.guild.id;
                const ticketCategory = db.get(`ticketCategory_${guildId}`);
                const adminRoles = db.get(`adminRoles_${guildId}`) || [];
                
                if (!ticketCategory) {
                    return interaction.reply({ content: '❌ لم يتم إعداد نظام التكت بعد! استخدم أمر setup أولاً', ephemeral: true });
                }

                const existingTicket = interaction.guild.channels.cache.find(
                    ch => ch.topic === `ticket-${interaction.user.id}`
                );

                if (existingTicket) {
                    return interaction.reply({ 
                        content: `❌ لديك تكت مفتوح بالفعل: ${existingTicket}`, 
                        ephemeral: true 
                    });
                }

                await interaction.deferReply({ ephemeral: true });

                const customProducts = db.get(`products_${guildId}`) || [];
                const selectedProductData = customProducts.find(p => p.id === selectedProduct);
                const productName = selectedProductData?.name || selectedProduct;

                const channel = await interaction.guild.channels.create({
                    name: `ticket-${productName.toLowerCase().replace(/\s+/g, '-')}-${interaction.user.username}`,
                    type: ChannelType.GuildText,
                    parent: ticketCategory,
                    topic: `ticket-${interaction.user.id}`
                });

                const permissionsToSet = [
                    {
                        id: interaction.guild.id,
                        deny: [PermissionFlagsBits.ViewChannel],
                    },
                    {
                        id: interaction.user.id,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
                    }
                ];

                adminRoles.forEach(roleId => {
                    permissionsToSet.push({
                        id: roleId,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
                    });
                });

                await channel.permissionOverwrites.set(permissionsToSet);

                const ticketEmbed = new EmbedBuilder()
                    .setColor('#00FFEB')
                    .setTitle('🎫 تم فتح تكت جديد')
                    .setDescription(`${interaction.user} يا روحي كيف نقدر نساعدك؟\n\nاكتب الي تحتاجه بظبط!`)
                    .addFields(
                        { name: '📦 المنتج', value: productName, inline: true }
                    )
                    .setFooter({ text: 'Ticket System' })
                    .setTimestamp();

                const closeButton = new ButtonBuilder()
                    .setCustomId(`close_ticket`)
                    .setLabel('إغلاق التكت')
                    .setStyle(ButtonStyle.Danger);

                const claimButton = new ButtonBuilder()
                    .setCustomId(`claim_ticket`)
                    .setLabel('أخذ التكت')
                    .setStyle(ButtonStyle.Success);

                const row = new ActionRowBuilder()
                    .addComponents(closeButton, claimButton);

                await channel.send({ embeds: [ticketEmbed], components: [row] });

                await interaction.editReply({ content: `✅ تم فتح التكت في ${channel}` });

                const adminNotificationEmbed = new EmbedBuilder()
                    .setColor('#FFD700')
                    .setTitle('📬 تكت جديد!')
                    .setDescription(`تكت جديد من ${interaction.user}\n\n**المنتج:** ${productName}\n**الرابط:** ${channel}`)
                    .setFooter({ text: 'Ticket System' })
                    .setTimestamp();

                const adminRoleUsers = new Set();
                for (const roleId of adminRoles) {
                    const role = interaction.guild.roles.cache.get(roleId);
                    if (role) {
                        role.members.forEach(member => {
                            if (!member.user.bot) {
                                adminRoleUsers.add(member.user.id);
                            }
                        });
                    }
                }

                for (const userId of adminRoleUsers) {
                    try {
                        const user = await client.users.fetch(userId);
                        await user.send({ embeds: [adminNotificationEmbed] });
                    } catch (error) {
                        console.error(`Could not send DM to ${userId}:`, error);
                    }
                }

                // إرسال لوق
                const logChannelId = db.get(`logChannel_${guildId}`);
                if (logChannelId) {
                    try {
                        const logChannel = await interaction.guild.channels.fetch(logChannelId);
                        if (logChannel) {
                            const logEmbed = new EmbedBuilder()
                                .setColor('#00FFEB')
                                .setTitle('🎫 تم فتح تكت جديد')
                                .setDescription(`**المستخدم:** ${interaction.user}\n**المنتج:** ${productName}\n**التكت:** ${channel}`)
                                .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
                                .setFooter({ text: 'Ticket Bot Logs' })
                                .setTimestamp();
                            await logChannel.send({ embeds: [logEmbed] });
                        }
                    } catch (error) {
                        console.error('Error sending log:', error);
                    }
                }
            }
        } else if (interaction.isButton()) {
            const buttonId = interaction.customId;
            const ticketChannelTopic = interaction.channel.topic;

            if (buttonId === 'close_ticket') {
                const guildId = interaction.guild.id;
                const adminRoles = db.get(`adminRoles_${guildId}`) || [];
                const isAdmin = interaction.member.permissions.has(PermissionFlagsBits.Administrator) || 
                               interaction.member.roles.cache.some(role => adminRoles.includes(role.id));

                if (!isAdmin) {
                    return interaction.reply({ content: '❌ فقط الإدارة يمكنهم إغلاق التكت!', ephemeral: true });
                }

                const ticketChannelTopic = interaction.channel.topic;
                const ticketUserId = ticketChannelTopic.split('-')[1];

                const embed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setDescription('🔒 جاري إغلاق التكت...')
                    .setFooter({ text: 'Ticket System' })
                    .setTimestamp();

                await interaction.reply({ embeds: [embed] });

                setTimeout(async () => {
                    try {
                        // تغيير الـ permissions - إخفاء من المستخدم
                        const permissionsToSet = [
                            {
                                id: guildId,
                                deny: [PermissionFlagsBits.ViewChannel],
                            }
                        ];

                        // إضافة رولات الإدارة فقط
                        adminRoles.forEach(roleId => {
                            permissionsToSet.push({
                                id: roleId,
                                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
                            });
                        });

                        await interaction.channel.permissionOverwrites.set(permissionsToSet);

                        // إضافة علامة أن التكت مغلق
                        await interaction.channel.setTopic(`ticket-${ticketUserId}-CLOSED`);

                        const closedEmbed = new EmbedBuilder()
                            .setColor('#FF0000')
                            .setTitle('🔒 تم إغلاق التكت')
                            .setDescription('تم إغلاق هذا التكت بنجاح.')
                            .setFooter({ text: 'Ticket System' })
                            .setTimestamp();

                        await interaction.channel.send({ embeds: [closedEmbed] });

                        // إرسال لوق
                        const logChannelId = db.get(`logChannel_${guildId}`);
                        if (logChannelId) {
                            try {
                                const logChannel = await interaction.guild.channels.fetch(logChannelId);
                                if (logChannel) {
                                    const logEmbed = new EmbedBuilder()
                                        .setColor('#FF0000')
                                        .setTitle('🔒 تم إغلاق تكت')
                                        .setDescription(`**التكت:** ${interaction.channel}\n**أغلقه:** ${interaction.user}`)
                                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
                                        .setFooter({ text: 'Ticket Bot Logs' })
                                        .setTimestamp();
                                    await logChannel.send({ embeds: [logEmbed] });
                                }
                            } catch (error) {
                                console.error('Error sending log:', error);
                            }
                        }
                    } catch (error) {
                        console.error('Error closing ticket:', error);
                    }
                }, 1000);
            } else if (buttonId === 'claim_ticket') {
                const guildId = interaction.guild.id;
                const adminRoles = db.get(`adminRoles_${guildId}`) || [];
                const isAdmin = interaction.member.permissions.has(PermissionFlagsBits.Administrator) || 
                               interaction.member.roles.cache.some(role => adminRoles.includes(role.id));

                if (!isAdmin) {
                    return interaction.reply({ content: '❌ فقط الإدارة يمكنهم أخذ التكت!', ephemeral: true });
                }

                const embed = new EmbedBuilder()
                    .setColor('#00FF00')
                    .setTitle('✅ تم أخذ التكت!')
                    .setDescription(`${interaction.user} قام بأخذ هذا التكت وسيرد عليك قريباً.`)
                    .setFooter({ text: 'Ticket System' })
                    .setTimestamp();

                await interaction.reply({ embeds: [embed] });
            } else if (buttonId === 'confirm_archive') {
                const guildId = interaction.guild.id;
                const adminRoles = db.get(`adminRoles_${guildId}`) || [];
                const isAdmin = interaction.member.permissions.has(PermissionFlagsBits.Administrator) || 
                               interaction.member.roles.cache.some(role => adminRoles.includes(role.id));

                if (!isAdmin) {
                    return interaction.reply({ content: '❌ فقط الإدارة يمكنهم حذف التكتات!', ephemeral: true });
                }

                const embed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setDescription('🗑️ جاري حذف التكت...')
                    .setFooter({ text: 'Archive System' })
                    .setTimestamp();

                await interaction.reply({ embeds: [embed] });

                setTimeout(async () => {
                    try {
                        await interaction.channel.delete('تم حذف التكت المغلق');
                    } catch (error) {
                        console.error('Error deleting ticket:', error);
                    }
                }, 2000);
            } else if (buttonId === 'cancel_archive') {
                const embed = new EmbedBuilder()
                    .setColor('#00FF00')
                    .setDescription('✅ تم إلغاء الحذف.')
                    .setFooter({ text: 'Archive System' })
                    .setTimestamp();

                await interaction.reply({ embeds: [embed], ephemeral: true });
            }
        }
    } catch (error) {
        console.error('Interaction error:', error);
        if (interaction.replied || interaction.deferred) {
            await interaction.editReply({ content: 'حدث خطأ!' });
        } else {
            await interaction.reply({ content: 'حدث خطأ!', ephemeral: true });
        }
    }
});

require('dotenv').config();
client.login(process.env.Pirt_YT);
