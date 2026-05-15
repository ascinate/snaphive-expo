import React, { useState } from "react";
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Platform,
    StatusBar,
    ScrollView,
    ActivityIndicator
} from "react-native";
import { Image } from 'expo-image';
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface AutoSyncModalProps {
    visible: boolean;
    photoCount: number;
    photos: any[];
    hives: any[];
    onSkip: () => void;
    onCreate: () => void;
    onUploadToHive: (hiveId: string) => Promise<void>;
}

const AutoSyncModal: React.FC<AutoSyncModalProps> = ({ 
    visible, 
    photoCount, 
    photos = [], 
    hives = [], 
    onSkip, 
    onCreate,
    onUploadToHive
}) => {
    const insets = useSafeAreaInsets();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    
    const [showHiveModal, setShowHiveModal] = useState(false);
    const [selectedHiveId, setSelectedHiveId] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);

    const progress = photos.length > 0 ? ((currentIndex + 1) / photos.length) * 100 : 0;

    const handleNext = () => {
        if (currentIndex < photos.length - 1) setCurrentIndex(currentIndex + 1);
    };

    const handlePrev = () => {
        if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
    };

    const handleSelectHiveAndUpload = async (hiveId: string) => {
        setIsUploading(true);
        try {
            await onUploadToHive(hiveId);
            setShowHiveModal(false);
        } catch (error) {
            console.error("Upload error:", error);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
            <View style={[styles.overlay, { backgroundColor: colors.background }]}>
                <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
                    <View style={styles.fullScreen}>
                        <Image
                            source={{ uri: photos[currentIndex]?.uri }}
                            style={styles.backgroundImage}
                            contentFit="cover"
                            transition={300}
                        />
                        <View style={styles.overlayDark} />

                        {/* Navigation Taps */}
                        <View style={styles.tapContainer}>
                            <TouchableOpacity style={styles.tapArea} onPress={handlePrev} />
                            <TouchableOpacity style={styles.tapArea} onPress={handleNext} />
                        </View>

                        {/* Top Bar */}
                        <View style={[styles.topBar, { top: insets.top + 10 }]}>
                            <View style={styles.progressBarContainer}>
                                <View style={[styles.progressBar, { width: `${progress}%`, backgroundColor: colors.primary }]} />
                            </View>
                            <TouchableOpacity onPress={onSkip} style={styles.closeBtn}>
                                <Ionicons name="close" size={28} color="#FFF" />
                            </TouchableOpacity>
                        </View>

                        {/* Bottom Content */}
                        <View style={[styles.bottomContent, { paddingBottom: insets.bottom + 20 }]}>
                            <Text style={styles.previewText}>
                                Create Hive with {photoCount} new {photoCount === 1 ? 'photo' : 'photos'}?
                            </Text>
                            <Text style={styles.descriptionText}>
                                We found new memories on your device.{"\n"}Create a Hive to auto-sync and share them!
                            </Text>

                            <TouchableOpacity style={styles.primaryButton} onPress={onCreate}>
                                <LinearGradient
                                    colors={colors.primaryGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.buttonGradient}
                                >
                                    <Text style={styles.primaryButtonText}>Create New Hive</Text>
                                </LinearGradient>
                            </TouchableOpacity>

                            <TouchableOpacity onPress={() => setShowHiveModal(true)} style={styles.secondaryButton}>
                                <Text style={[styles.secondaryButtonText, { color: '#FFF' }]}>
                                    Add to existing hive →
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </SafeAreaView>
            </View>

            {/* Hive Selection Modal */}
            <Modal visible={showHiveModal} transparent animationType="slide">
                <View style={styles.hiveModalOverlay}>
                    <View style={[styles.hiveModal, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 20 }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: colors.text }]}>Select a Hive</Text>
                            <TouchableOpacity onPress={() => setShowHiveModal(false)}>
                                <Ionicons name="close" size={24} color={colors.text} />
                            </TouchableOpacity>
                        </View>
                        
                        <ScrollView style={styles.hiveList} showsVerticalScrollIndicator={false}>
                            {hives.map((hive) => (
                                <TouchableOpacity 
                                    key={hive._id} 
                                    style={[styles.hiveItem, { borderColor: colors.border }]}
                                    onPress={() => handleSelectHiveAndUpload(hive._id)}
                                    disabled={isUploading}
                                >
                                    <Image 
                                        source={{ uri: hive.coverImage }} 
                                        style={styles.hiveThumb} 
                                        contentFit="cover"
                                    />
                                    <View style={styles.hiveInfo}>
                                        <Text style={[styles.hiveName, { color: colors.text }]}>{hive.hiveName}</Text>
                                        <Text style={[styles.hiveMembers, { color: colors.icon }]}>{hive.members?.length || 0} Members</Text>
                                    </View>
                                    {isUploading && selectedHiveId === hive._id ? (
                                        <ActivityIndicator size="small" color={colors.primary} />
                                    ) : (
                                        <Ionicons name="chevron-forward" size={20} color={colors.icon} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </Modal>
    );
};

export default AutoSyncModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
    },
    fullScreen: {
        flex: 1,
        position: 'relative',
    },
    backgroundImage: {
        ...StyleSheet.absoluteFillObject,
    },
    overlayDark: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    tapContainer: {
        ...StyleSheet.absoluteFillObject,
        flexDirection: 'row',
    },
    tapArea: {
        flex: 1,
    },
    topBar: {
        position: 'absolute',
        left: 20,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    progressBarContainer: {
        flex: 1,
        height: 4,
        backgroundColor: 'rgba(255,255,255,0.3)',
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
    },
    closeBtn: {
        padding: 5,
    },
    bottomContent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 25,
        alignItems: 'center',
    },
    previewText: {
        fontSize: 22,
        fontWeight: '800',
        color: '#FFF',
        textAlign: 'center',
        marginBottom: 10,
    },
    descriptionText: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 30,
    },
    primaryButton: {
        width: '100%',
        height: 56,
        borderRadius: 28,
        overflow: 'hidden',
        marginBottom: 15,
    },
    buttonGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    primaryButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    },
    secondaryButton: {
        paddingVertical: 10,
    },
    secondaryButtonText: {
        fontSize: 15,
        fontWeight: '600',
    },
    hiveModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    hiveModal: {
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 25,
        maxHeight: '70%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    hiveList: {
        width: '100%',
    },
    hiveItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    hiveThumb: {
        width: 50,
        height: 50,
        borderRadius: 10,
        marginRight: 15,
    },
    hiveInfo: {
        flex: 1,
    },
    hiveName: {
        fontSize: 15,
        fontWeight: '600',
    },
    hiveMembers: {
        fontSize: 12,
        marginTop: 2,
    },
});
