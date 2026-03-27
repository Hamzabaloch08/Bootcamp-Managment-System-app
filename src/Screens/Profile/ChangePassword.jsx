import { View, Text, ScrollView, Platform, KeyboardAvoidingView, Alert } from 'react-native'
import React, { useState } from 'react'
import { StatusBar } from 'expo-status-bar'
import { useSelector, useDispatch } from 'react-redux'
import AsyncStorage from '@react-native-async-storage/async-storage'
import CustomInput from '../../Components/CustomInput'
import CustomButton from '../../Components/CustomButton'
import ScreenHeader from '../../Components/ScreenHeader'
import { changePassword } from '../../redux/Thunks/AuthThunks'

const ChangePassword = ({ navigation }) => {
    const dispatch = useDispatch()
    const { loading, error } = useSelector(state => state.auth)

    const [oldPassword, setOldPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [errors, setErrors] = useState({})

    const validate = () => {
        const newErrors = {}
        if (!oldPassword) newErrors.oldPassword = 'Old password is required'
        if (!newPassword) newErrors.newPassword = 'New password is required'
        else if (newPassword.length < 6) newErrors.newPassword = 'Password must be at least 6 characters'
        if (!confirmPassword) newErrors.confirmPassword = 'Please confirm your password'
        else if (newPassword !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match'
        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async () => {
        if (!validate()) return

        const token = await AsyncStorage.getItem('token')
        const result = await dispatch(changePassword({ oldPassword, newPassword, token }))

        if (changePassword.fulfilled.match(result)) {
            Alert.alert('Success', 'Password changed successfully.', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ])
        } else {
            Alert.alert('Error', result.payload || 'Something went wrong.')
        }
    }

    return (
        <View className="flex-1 bg-white">
            <StatusBar style="dark" />
            <ScreenHeader title="Change Password" navigation={navigation} />
            <KeyboardAvoidingView
                className="flex-1"
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <ScrollView
                    className="flex-1"
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 30 }}
                >
                    <View className="items-center pt-8 pb-4">
                        <Text className="text-sm text-gray-400 text-center px-8">
                            Enter your current password and choose a new one
                        </Text>
                    </View>

                    <View className="px-6">
                        <CustomInput
                            label="Old Password"
                            iconName="lock-outline"
                            placeholder="Enter current password"
                            value={oldPassword}
                            onChangeText={setOldPassword}
                            secureTextEntry
                            error={errors.oldPassword}
                        />
                        <CustomInput
                            label="New Password"
                            iconName="lock-plus-outline"
                            placeholder="Enter new password"
                            value={newPassword}
                            onChangeText={setNewPassword}
                            secureTextEntry
                            error={errors.newPassword}
                        />
                        <CustomInput
                            label="Confirm Password"
                            iconName="lock-check-outline"
                            placeholder="Confirm new password"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            error={errors.confirmPassword}
                        />

                        {error && (
                            <Text className="text-sm text-red-500 text-center mb-4">{error}</Text>
                        )}

                        <View className="mt-2">
                            <CustomButton
                                title="Update Password"
                                onPress={handleSubmit}
                                loading={loading}
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    )
}

export default ChangePassword
