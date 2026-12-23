import RFYicon from '@/src/shared/assets/icons/roque-fy.png';
import HeaderMenu from '@/src/shared/components/HeaderMenu';
import React from 'react';
import { Image, Text, View } from 'react-native';

export default function Header() {
    return (
        <View className='bg-[#2a2a40] p-4 flex-row items-center justify-between'>
            <View className='flex-row items-center space-x-2'>
                <Image source={RFYicon} className='w-16 h-16' />
                <Text className='text-white text-xl font-bold'>
                    RoqueFy
                </Text>
            </View>
            <HeaderMenu />
        </View >
    )
}
