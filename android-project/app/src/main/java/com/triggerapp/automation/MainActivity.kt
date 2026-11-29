package com.triggerapp.automation

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.triggerapp.automation.ui.screens.CreateEditTriggerScreen
import com.triggerapp.automation.ui.screens.HomeScreen
import com.triggerapp.automation.ui.theme.TriggerAppTheme
import com.triggerapp.automation.ui.viewmodel.TriggerViewModel

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            TriggerAppTheme {
                val viewModel: TriggerViewModel = viewModel()
                val navController = rememberNavController()
                val lifecycleOwner = LocalLifecycleOwner.current

                // Re-check Accessibility, DND, and Write Settings when returning from System Settings
                DisposableEffect(lifecycleOwner) {
                    val observer = LifecycleEventObserver { _, event ->
                        if (event == Lifecycle.Event.ON_RESUME) {
                            viewModel.refreshPermissions()
                        }
                    }
                    lifecycleOwner.lifecycle.addObserver(observer)
                    onDispose {
                        lifecycleOwner.lifecycle.removeObserver(observer)
                    }
                }

                val rules by viewModel.rules.collectAsStateWithLifecycle()
                val installedApps by viewModel.installedApps.collectAsStateWithLifecycle()
                val isLoadingApps by viewModel.isLoadingApps.collectAsStateWithLifecycle()
                val permissionStatus by viewModel.permissionStatus.collectAsStateWithLifecycle()
                val editorState by viewModel.editorState.collectAsStateWithLifecycle()

                NavHost(
                    navController = navController,
                    startDestination = "home"
                ) {
                    composable("home") {
                        HomeScreen(
                            rules = rules,
                            installedApps = installedApps,
                            permissionStatus = permissionStatus,
                            onToggleRule = viewModel::toggleRuleEnabled,
                            onDeleteRule = viewModel::deleteRule,
                            onEditRule = { ruleId ->
                                viewModel.startEditRule(ruleId)
                                navController.navigate("editor")
                            },
                            onCreateRule = {
                                viewModel.startCreateRule()
                                navController.navigate("editor")
                            }
                        )
                    }

                    composable("editor") {
                        CreateEditTriggerScreen(
                            editorState = editorState,
                            installedApps = installedApps,
                            isLoadingApps = isLoadingApps,
                            onSelectTriggerApp = viewModel::selectTriggerApp,
                            onAddAction = viewModel::addAction,
                            onUpdateAction = viewModel::updateAction,
                            onRemoveAction = viewModel::removeAction,
                            onCancel = { navController.popBackStack() },
                            onSave = {
                                viewModel.saveEditorRule {
                                    navController.popBackStack()
                                }
                            }
                        )
                    }
                }
            }
        }
    }
}
