---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2321行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L121 fn `ownHas`
- L130 fn `turnGrants`
- L140 fn `baseDef`
- L167 fn `creatureIfMet`
- L179 fn `asTamaseed`
- L187 fn `withGodLinks`
- L208 **export** fn `godLinkKinds`
- L215 **export** fn `psychicBackDef`
- L226 fn `asSoul`
- L234 fn `withSouls`
- L254 fn `withSurvivors`
- L270 **export** fn `forbiddenDef`
- L294 **export** fn `isIgnored`
- L304 **export** fn `battleCards`
- L310 **export** fn `battleAndFields`
- L315 **export** fn `castleShields`
- L322 **export** fn `isFortified`
- L326 **export** fn `isCastleDef`
- L331 **export** fn `canSummonFromZone`
- L341 **export** fn `canChargeCard`
- L349 **export** fn `graveManaLocked`
- L355 **export** fn `zoneSummonSource`
- L375 fn `shieldCopyDef`
- L383 fn `hyperDef`
- L400 **export** fn `hyperizeCandidates`
- L418 **export** fn `manaHasAllCivs`
- L431 fn `payCivs`
- L438 fn `hasRace`
- L442 **export** fn `matchFilter`
- L452 **export** fn `matchTwinSpellSide`
- L461 fn `matchFilterImpl`
- L659 **export** fn `canTapAbility`
- L669 **export** fn `tapAbilitySources`
- L677 **export** fn `gearsOn`
- L682 **export** fn `matchFace`
- L708 **export** interface `ActiveStatic`
- L715 **export** fn `activeStatics`
- L719 fn `activeStaticsImpl`
- L742 **export** fn `abilitiesIgnored`
- L752 fn `faceUpShieldsIgnored`
- L756 fn `turnIgnored`
- L770 fn `permanentIgnores`
- L781 **export** fn `spellEffectsIgnored`
- L788 fn `namedIgnored`
- L797 **export** fn `cardLabel`
- L814 **export** fn `shieldTriggerIgnored`
- L831 **export** fn `shieldTriggerLocked`
- L839 fn `ownerMatches`
- L843 fn `appliesToCreature`
- L853 fn `mergeKeywords`
- L873 **export** fn `keywords`
- L877 fn `keywordsImpl`
- L905 **export** fn `withoutAttackLocks`
- L911 **export** fn `ignoresAttackLocks`
- L915 **export** fn `power`
- L921 fn `staticPower`
- L931 fn `powerImpl`
- L957 **export** fn `foeCutCandidates`
- L961 **export** fn `breakerCount`
- L981 fn `justDiving`
- L988 **export** fn `isUntargetable`
- L1004 **export** fn `cannotBeAttacked`
- L1010 **export** fn `oncePerTurnCostMods`
- L1031 **export** fn `effectiveCost`
- L1039 fn `effectiveCostImpl`
- L1139 fn `civFloor`
- L1144 **export** fn `evolveCount`
- L1149 fn `bestEvolveTotal`
- L1156 **export** fn `tapDiscount`
- L1162 **export** fn `usesHyperEnergy`
- L1174 **export** fn `sasageruCandidates`
- L1186 **export** fn `minimalSacrifice`
- L1201 **export** fn `playLimitReached`
- L1216 **export** fn `isAura`
- L1221 **export** fn `gearEvolutionBases`
- L1225 **export** fn `isCrossGear`
- L1230 **export** fn `isGrCard`
- L1235 **export** fn `canCross`
- L1245 **export** fn `openDeckTop`
- L1250 **export** fn `cannotLeaveNow`
- L1261 **export** fn `cuteness`
- L1267 **export** fn `cannotLose`
- L1277 **export** fn `handProtected`
- L1282 **export** fn `forcedAttackers`
- L1288 **export** const `sharesGraveSpellCiv`
- L1296 **export** fn `entryBlocked`
- L1316 **export** fn `useBlocked`
- L1336 **export** fn `freeCross`
- L1341 **export** fn `crossCost`
- L1354 **export** fn `crossPayment`
- L1364 **export** fn `playRestriction`
- L1414 **export** fn `isSummoningSick`
- L1423 **export** fn `canAttackWith`
- L1427 fn `canAttackWithImpl`
- L1450 **export** fn `attackTargets`
- L1459 fn `attackTargetsImpl`
- L1522 **export** fn `blockersFor`
- L1555 fn `wantsPermanent`
- L1559 **export** fn `targetCandidates`
- L1591 **export** fn `faceUpShieldCards`
- L1595 **export** fn `countQuantity`
- L1636 **export** fn `evalCondition`
- L1910 fn `simpleSpec`
- L1915 **export** fn `multiEvolveSpec`
- L1920 **export** fn `evolveSourceCandidates`
- L1938 fn `slotsMatch`
- L1944 **export** fn `validEvolveSources`
- L1956 **export** fn `defaultEvolveSources`
- L1984 **export** fn `evolutionBases`
- L2006 fn `matchesEvolvesFrom`
- L2015 **export** fn `canBeEvolutionSource`
- L2029 **export** fn `choosePayment`
- L2037 **export** fn `untappedPaySources`
- L2045 **export** fn `manaNumber`
- L2051 **export** fn `payMana`
- L2107 fn `assignCivs`
- L2125 **export** fn `altCost`
- L2136 fn `altCostBase`
- L2163 **export** fn `altPayment`
- L2170 fn `spellUnpayable`
- L2174 **export** fn `altPlaysOf`
- L2191 **export** fn `altUsable`
- L2207 **export** fn `canPlayAlt`
- L2215 **export** fn `fushigiCandidates`
- L2219 **export** fn `canPlay`
- L2223 fn `canPlayImpl`
- L2244 **export** fn `untappedManaCount`
- L2249 **export** fn `resolvingSpells`
- L2256 **export** fn `handCards`
- L2263 **export** fn `zoneList`
- L2267 **export** fn `isIdle`
- L2271 **export** fn `instancesIn`
- L2276 **export** fn `swapOf`
- L2285 **export** fn `attackSwapCandidates`
- L2317 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1638 · and:1640 · or:1642 · compare:1644 · enteredRaceThisTurn:1651 · attackedThisTurn:1653 · linkedWith:1655 · extraTurnNow:1661 · selfIsEvolution:1663 · summonedThisTurn:1669 · otherBrokeThisTurn:1671 · castThisTurn:1673 · turnTally:1675 · chosenDistinctNames:1693 · didNot:1697 · leftBattleThisTurn:1699 · shieldLeftThisTurn:1701 · gravePutThisTurn:1703 · enteredFreeThisTurn:1705 · nthAttackThisTurn:1707 · enteredNamedThisTurn:1709 · firstAttackThisTurn:1711 · crossed:1713 · entry:1717 · castByName:1726 · godLinked:1728 · shieldForce:1730 · selfPower:1734 · paidWithRace:1739 · hadUnderCost:1741 · godLinkCount:1743 · selfMatches:1745 · attackingPlayer:1747 · shieldAddedThisTurn:1749 · discardedThisTurn:1751 · destroyedThisTurn:1753 · attackingCreature:1756 · abareAttack:1758 · firstOwnDestroyed:1762 · selfAttacking:1764 · civsInBattle:1766 · hostAlsoGear:1778 · otherEquipped:1782 · firstOfName:1784 · gearAttached:1786 · ownPowerLargest:1790 · underHas:1794 · chosenLostBattle:1796 · leftTapped:1798 · manaMoreThanFoe:1800 · soulKinds:1802 · chosenTotalCost:1804 · otherAwokeThisTurn:1806 · goingSecond:1808 · enteredLastOwnTurn:1810 · leftByFoeEffect:1812 · ownFirstTurn:1814 · sameNameCount:1816 · battleWinsThisTurn:1820 · brokeThisAttack:1822 · brokeShieldThisTurn:1824 · selfTapped:1826 · wonBattleThisTurn:1829 · selfEnteredThisTurn:1831 · attackedWithPower:1833 · subjectEnteredFree:1837 · enteredThisTurn:1842 · hasAura:1846 · olCrossed:1850 · underCount:1854 · opponentTurn:1856 · inExtraTurn:1858 · selfUnattackedThisTurn:1860 · firstAttackOnMe:1862 · shieldsBrokenThisTurn:1864 · playedFreeThisTurn:1866 · enteredByRevolution:1870 · usedThisTurn:1872 · chosenMatches:1874 · selfEnteredByAlt:1879 · selfHyper:1882 · selfHasWeapon:1884 · selfFirstTap:1886 · selfAttackCount:1887 · selfSealed:1892 · manaPutThisTurn:1894 · selfUntappedAtStart:1896 · firstTapThisTurn:1898

