const { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessages
    ]
});

// 봇이 준비되었을 때
client.on('ready', () => {
    console.log(`${client.user.tag} 봇이 로그인되었습니다!`);
});

// !인사 명령어 처리
client.on('messageCreate', async message => {
    if (message.author.bot) return;

    if (message.content === '!인사') {
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('select_welcome')
                .setLabel('스티커 골라 인사하기')
                .setStyle(ButtonStyle.Primary)
        );
        await message.channel.send({ content: "인사 방법을 선택하세요:", components: [row] });
    }
});

// 멤버 입장 시 환영 버튼
client.on('guildMemberAdd', async member => {
    const channelId = '1421815318996586516'; 
    const channel = member.guild.channels.cache.get(channelId);
    if (!channel) return;

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('default_welcome').setLabel('환영하기').setStyle(ButtonStyle.Success)
    );

    await channel.send({
        content: `반가워요 ${member.user.username}님! 버튼을 눌러 환영해주세요!`,
        components: [row]
    });
});

// 버튼 및 메뉴 상호작용
client.on('interactionCreate', async interaction => {
    // 1. 환영하기 버튼
    if (interaction.isButton() && interaction.customId === 'default_welcome') {
        const stickerId = '1514907128861556846';
        const sticker = await interaction.guild.stickers.fetch(stickerId).catch(() => null);
        
        await interaction.reply({
            content: `${interaction.user.username}님 환영합니다!`,
            stickers: sticker ? [sticker] : []
        });
    }

    // 2. 스티커 선택 버튼
    if (interaction.isButton() && interaction.customId === 'select_welcome') {
        const stickers = interaction.guild.stickers.cache;
        if (stickers.size === 0) return interaction.reply({ content: "등록된 서버 스티커가 없습니다.", ephemeral: true });

        const options = stickers.map(s => ({ label: s.name, value: s.id }));
        const menu = new StringSelectMenuBuilder()
            .setCustomId('sticker_select')
            .setPlaceholder('인사할 스티커를 선택하세요')
            .addOptions(options.slice(0, 25));

        await interaction.reply({ 
            components: [new ActionRowBuilder().addComponents(menu)], 
            ephemeral: true 
        });
    }

    // 3. 스티커 선택 후 전송 (가장 확실한 전송 방식 적용)
    if (interaction.isStringSelectMenu() && interaction.customId === 'sticker_select') {
        const stickerId = interaction.values[0];
        const sticker = await interaction.guild.stickers.fetch(stickerId).catch(() => null);
        
        // 메뉴창을 닫고 채널로 직접 전송
        await interaction.deferUpdate(); 
        await interaction.channel.send({
            content: `${interaction.user.username}님이 스티커로 환영합니다!`,
            stickers: sticker ? [sticker] : []
        });
    }
});

client.login(process.env.DISCORD_TOKEN);