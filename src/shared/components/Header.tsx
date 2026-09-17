import RFYicon from '@/src/shared/assets/icons/roque-fy.png';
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
            <View className='flex-row gap-1 items-center'>
                <Text className='text-white text-sm'>
                    Your favorite lyrics library
                </Text>
            </View>
        </View >
    )
}
