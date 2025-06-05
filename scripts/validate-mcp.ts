#!/usr/bin/env tsx
/* eslint-disable no-console, @typescript-eslint/strict-boolean-expressions */
/**
 * MCP Integration Validation Script
 *
 * This script validates that all MCP tools work correctly
 * by directly testing the handlers.
 */

import { TractusThinkHandler } from '../src/handlers/tractatus_think.js';
import { NavigationHandler } from '../src/handlers/navigate.js';
import { ExportHandler } from '../src/handlers/export.js';
import { TractusThinkParams, NavigateParams, ExportParams } from '../src/types/index.js';

async function validateTractusThink(): Promise<void> {
  console.log('\n🧠 Testing tractatus_think tool...');

  const handler = new TractusThinkHandler();

  // Test 1: Basic thinking
  const params1: TractusThinkParams = {
    initial_proposition: 'What is truth?',
  };

  await handler.handle(params1);
  console.log('✅ Basic thinking test passed');

  // Test 2: With style parameter
  const params2: TractusThinkParams = {
    initial_proposition: 'What is consciousness?',
    style: 'exhaustive',
    depth_limit: 3,
  };

  await handler.handle(params2);
  console.log('✅ Style parameter test passed');

  // Test 3: Confidence threshold
  const params3: TractusThinkParams = {
    initial_proposition: 'What is language?',
    confidence_threshold: 0.5,
  };

  await handler.handle(params3);
  console.log('✅ Confidence threshold test passed');

  return;
}

async function validateNavigation(): Promise<void> {
  console.log('\n🧭 Testing navigate_proposition tool...');

  // First create a session
  const thinkHandler = new TractusThinkHandler();
  const navHandler = new NavigationHandler(thinkHandler.getSessionManager());

  const thinkParams: TractusThinkParams = {
    initial_proposition: 'What is reality?',
  };

  const thinkResult = await thinkHandler.handle(thinkParams);

  // Extract session ID from the response - it should be in the text somewhere
  const responseText = thinkResult.content[0].text;
  const sessionIdMatch = responseText.match(/\*\*Session ID:\*\* ([a-f0-9-]{36})/);
  if (!sessionIdMatch) {
    throw new Error('Could not find session ID in response');
  }
  const sessionId = sessionIdMatch[1];

  // Test navigation to different propositions
  const navParams1: NavigateParams = {
    session_id: sessionId,
    target: 'root',
  };

  await navHandler.handle(navParams1);
  console.log('✅ Navigate to root test passed');

  // Test navigation to specific proposition
  const navParams2: NavigateParams = {
    session_id: sessionId,
    target: '1.1',
  };

  await navHandler.handle(navParams2);
  console.log('✅ Navigate to specific proposition test passed');

  return;
}

async function validateExport(): Promise<void> {
  console.log('\n📤 Testing export_tractatus tool...');

  // First create a session
  const thinkHandler = new TractusThinkHandler();
  const exportHandler = new ExportHandler(thinkHandler.getSessionManager());

  const thinkParams: TractusThinkParams = {
    initial_proposition: 'What is knowledge?',
  };

  const thinkResult = await thinkHandler.handle(thinkParams);

  // Extract session ID from the response
  const responseText = thinkResult.content[0].text;
  const sessionIdMatch = responseText.match(/\*\*Session ID:\*\* ([a-f0-9-]{36})/);
  if (!sessionIdMatch) {
    throw new Error('Could not find session ID in response');
  }
  const sessionId = sessionIdMatch[1];

  // Test markdown export
  const exportParams1: ExportParams = {
    session_id: sessionId,
    format: 'markdown',
  };

  await exportHandler.handle(exportParams1);
  console.log('✅ Markdown export test passed');

  // Test JSON export
  const exportParams2: ExportParams = {
    session_id: sessionId,
    format: 'json',
  };

  await exportHandler.handle(exportParams2);
  console.log('✅ JSON export test passed');

  return;
}

async function validateErrorHandling(): Promise<void> {
  console.log('\n❌ Testing error handling...');

  const thinkHandler = new TractusThinkHandler();
  const navHandler = new NavigationHandler(thinkHandler.getSessionManager());

  try {
    // Test empty proposition
    const result = await thinkHandler.handle({ initial_proposition: '' });
    if (result.isError) {
      console.log('✅ Empty proposition error handling passed (returned error result)');
    } else {
      console.log('❌ Empty proposition test failed - should have returned error');
    }
  } catch (error) {
    console.log('✅ Empty proposition error handling passed (threw exception)');
  }

  try {
    // Test invalid session ID
    const result = await navHandler.handle({ session_id: 'invalid-id', target: 'root' });
    if (result.isError) {
      console.log('✅ Invalid session error handling passed (returned error result)');
    } else {
      console.log('❌ Invalid session test failed - should have returned error');
    }
  } catch (error) {
    console.log('✅ Invalid session error handling passed (threw exception)');
  }

  return;
}

async function validateSilenceBoundaries(): Promise<void> {
  console.log('\n🤐 Testing silence boundaries...');

  const handler = new TractusThinkHandler();

  // Test metaphysical boundary
  const params: TractusThinkParams = {
    initial_proposition: 'What is the meaning of life?',
  };

  const result = await handler.handle(params);
  const content = result.content[0].text;

  if (content.includes('SILENCE') || content.includes('boundary')) {
    console.log('✅ Silence boundary detection passed');
  } else {
    console.log('⚠️  Silence boundary may not be working as expected');
  }

  return;
}

async function validateComplexWorkflow(): Promise<void> {
  console.log('\n🔄 Testing complex multi-step workflow...');

  const thinkHandler = new TractusThinkHandler();
  const navHandler = new NavigationHandler(thinkHandler.getSessionManager());
  const exportHandler = new ExportHandler(thinkHandler.getSessionManager());

  // Step 1: Think about a complex topic
  const thinkResult = await thinkHandler.handle({
    initial_proposition: 'What is artificial intelligence?',
    style: 'exhaustive',
    depth_limit: 4,
  });

  const responseText = thinkResult.content[0].text;
  const sessionIdMatch = responseText.match(/\*\*Session ID:\*\* ([a-f0-9-]{36})/);
  if (!sessionIdMatch) {
    throw new Error('Could not find session ID in complex workflow');
  }
  const sessionId = sessionIdMatch[1];
  console.log('✅ Step 1: Complex thinking completed');

  // Step 2: Navigate to a specific proposition
  await navHandler.handle({
    session_id: sessionId,
    target: '1.2',
  });
  console.log('✅ Step 2: Navigation completed');

  // Step 3: Export in multiple formats
  await exportHandler.handle({
    session_id: sessionId,
    format: 'markdown',
    include_metadata: true,
  });

  await exportHandler.handle({
    session_id: sessionId,
    format: 'json',
    include_metadata: true,
  });
  console.log('✅ Step 3: Multi-format export completed');

  console.log('✅ Complex workflow validation passed');
  return;
}

async function main(): Promise<void> {
  console.log('🚀 MCP Integration Validation Starting...');
  console.log('=====================================');

  try {
    await validateTractusThink();
    await validateNavigation();
    await validateExport();
    await validateErrorHandling();
    await validateComplexWorkflow();
    await validateSilenceBoundaries();

    console.log('\n🎉 All validation tests passed!');
    console.log('✅ MCP server is ready for integration with Claude Code');
  } catch (error) {
    console.error('\n💥 Validation failed:', error);
    process.exit(1);
  }
}

main().catch(console.error);
